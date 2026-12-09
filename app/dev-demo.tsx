/** Development shortcut: open agrogain://dev-demo (or exp://…/--/dev-demo) to load the sample farm. Does nothing in release builds. */
import { Redirect } from 'expo-router';
import { useEffect } from 'react';

import { loadDemo } from '@/lib/demo';
import { getState } from '@/lib/store';

export default function DevDemo() {
  useEffect(() => {
    if (__DEV__ && !getState().businesses.some((b) => b.name === 'Green Acres Farm')) loadDemo();
  }, []);
  return <Redirect href="/" />;
}
