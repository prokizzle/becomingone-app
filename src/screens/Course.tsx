// Course detail — hero + description + lesson list.
//
// Composes the course/* sub-components. The screen owns the
// sample-data fallback and the static layout shell; visual sections
// live in their own files.

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../theme/primitives';
import { FOUNDATIONS, type CourseData,   } from './courseData';
import { CourseHero } from './course/CourseHero';
import { CourseProgress } from './course/CourseProgress';
import { CourseLessonRow } from './course/CourseLessonRow';



interface CourseProps {
  courseId?: string;
  // Pass `undefined` to render the static Foundations sample (default
  // for previews); pass real data to render that.
  course?: CourseData;
  onBack?: () => void;
  onOpenLesson?: (lessonId: string) => void;
}

export function Course({ courseId, course: courseProp, onBack, onOpenLesson }: CourseProps) {
  void courseId;
  const course = courseProp ?? FOUNDATIONS;
  const insets = useSafeAreaInsets();
  const doneCount = course.lessons.filter((l) => l.status === 'done').length;

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
        showsVerticalScrollIndicator={false}
      >
        <CourseHero
          coverKind={course.coverKind}
          eyebrow={course.eyebrow}
          title={course.title}
          author={course.author}
          totalLessons={course.totalLessons}
          totalMinutes={course.totalMinutes}
          onBack={onBack}
        />

        <CourseProgress
          description={course.description}
          doneCount={doneCount}
          totalLessons={course.totalLessons}
        />

        <View style={styles.lessonList}>
          {course.lessons.map((lesson, i) => (
            <CourseLessonRow
              key={lesson.id}
              lesson={lesson}
              index={i}
              isLast={i === course.lessons.length - 1}
              onOpen={onOpenLesson}
            />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lessonList: { paddingHorizontal: 20, paddingTop: 18 },
});

export {type Lesson, type LessonStatus, type CourseData} from './courseData';