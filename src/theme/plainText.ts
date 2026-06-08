import React, { type ReactNode } from 'react';

export function plainTextFromChildren(children: ReactNode): string {
  if (children == null || typeof children === 'boolean') return '';
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  const chunks: string[] = [];
  React.Children.forEach(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      chunks.push(String(child));
      return;
    }
    if (React.isValidElement<{ children?: ReactNode }>(child) && child.props.children != null) {
      chunks.push(plainTextFromChildren(child.props.children));
    }
  });
  return chunks.join('');
}
