package expo.modules.meditationaudio

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.KeyStore
import java.security.MessageDigest
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

class CacheException(message: String) : Exception(message)

/**
 * Downloads remote audio, caches it AES-256-GCM-encrypted on disk, and decrypts
 * to a short-lived temp file only for playback. Mirrors iOS `EncryptedAudioCache`:
 * the key is a per-device random key (AndroidKeyStore here, Keychain there) — so
 * this is local at-rest protection, NOT a shared server key, and Android is free
 * to use its own scheme. Cache key = SHA-256(url) hex, matching the iOS layout.
 *
 * On-disk format per `.enc` file: 12-byte GCM IV ‖ ciphertext ‖ 16-byte tag.
 */
class EncryptedAudioCache(context: Context) {
  private val appContext = context.applicationContext
  private val cacheDir: File = File(appContext.cacheDir, "EncryptedAudio").apply { mkdirs() }

  companion object {
    private const val KEY_ALIAS = "com.feelingmindful.audiocache"
    private const val TRANSFORMATION = "AES/GCM/NoPadding"
    private const val GCM_TAG_BITS = 128
    private const val GCM_IV_BYTES = 12
    private const val ANDROID_KEYSTORE = "AndroidKeyStore"
  }

  /** Decrypted, playable local file for [remoteUrl] — downloads + encrypts into the cache on first use. */
  fun getPlayableFile(remoteUrl: String): File {
    val encrypted = ensureCached(remoteUrl)
    return decryptToTempFile(encrypted)
  }

  /** Download + encrypt + cache without producing a playable file. */
  fun prefetch(remoteUrl: String) {
    ensureCached(remoteUrl)
  }

  fun clearCache() {
    cacheDir.listFiles()?.forEach { it.delete() }
  }

  private fun ensureCached(remoteUrl: String): File {
    val key = cacheKey(remoteUrl)
    val encrypted = File(cacheDir, "$key.enc")
    if (encrypted.exists()) return encrypted
    val plaintext = download(remoteUrl)
    val sealed = encrypt(plaintext)
    val tmp = File(cacheDir, "$key.enc.tmp")
    tmp.writeBytes(sealed)
    if (!tmp.renameTo(encrypted) && !encrypted.exists()) {
      throw CacheException("Failed to persist cache entry for $remoteUrl")
    }
    return encrypted
  }

  private fun cacheKey(url: String): String =
    MessageDigest.getInstance("SHA-256")
      .digest(url.toByteArray(Charsets.UTF_8))
      .joinToString("") { "%02x".format(it) }

  private fun download(remoteUrl: String): ByteArray {
    val conn = (URL(remoteUrl).openConnection() as HttpURLConnection).apply {
      connectTimeout = 30_000
      readTimeout = 30_000
      requestMethod = "GET"
      instanceFollowRedirects = true
    }
    try {
      val code = conn.responseCode
      if (code !in 200..299) throw CacheException("Download failed: HTTP $code for $remoteUrl")
      return conn.inputStream.use { it.readBytes() }
    } finally {
      conn.disconnect()
    }
  }

  private fun encrypt(plaintext: ByteArray): ByteArray {
    val cipher = Cipher.getInstance(TRANSFORMATION)
    cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey())
    val iv = cipher.iv // AndroidKeyStore generates a 12-byte GCM IV.
    val ciphertext = cipher.doFinal(plaintext) // ciphertext ‖ 16-byte tag
    return iv + ciphertext
  }

  private fun decryptToTempFile(encryptedFile: File): File {
    val sealed = encryptedFile.readBytes()
    if (sealed.size <= GCM_IV_BYTES) throw CacheException("Corrupt cache entry: ${encryptedFile.name}")
    val iv = sealed.copyOfRange(0, GCM_IV_BYTES)
    val ciphertext = sealed.copyOfRange(GCM_IV_BYTES, sealed.size)
    val cipher = Cipher.getInstance(TRANSFORMATION)
    cipher.init(Cipher.DECRYPT_MODE, getOrCreateKey(), GCMParameterSpec(GCM_TAG_BITS, iv))
    val plaintext = cipher.doFinal(ciphertext)
    val tmp = File.createTempFile("audio", ".tmp", appContext.cacheDir)
    tmp.writeBytes(plaintext)
    tmp.deleteOnExit()
    return tmp
  }

  private fun getOrCreateKey(): SecretKey {
    val ks = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }
    (ks.getEntry(KEY_ALIAS, null) as? KeyStore.SecretKeyEntry)?.let { return it.secretKey }
    val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, ANDROID_KEYSTORE)
    generator.init(
      KeyGenParameterSpec.Builder(
        KEY_ALIAS,
        KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT,
      )
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setKeySize(256)
        .build(),
    )
    return generator.generateKey()
  }
}
