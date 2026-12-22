import React from 'react';
import { KeyboardAvoidingView, ScrollView } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';

/** Scrollable form that stays above the keyboard. */
export function FormScreen({ children }: { children: React.ReactNode }) {
  const headerHeight = useHeaderHeight();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={{ flex: 1 }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
