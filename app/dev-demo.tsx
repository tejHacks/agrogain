/** Development shortcut: open agrogain://dev-demo (or exp://…/--/dev-demo) to load the sample farm. Does nothing in release builds. */
import { Redirect } from 'expo-router';

import { loadDemo } from '@/lib/demo';
import { getState } from '@/lib/store';

let done = false;

export default function DevDemo() {
  if (__DEV__ && !done && !getState().businesses.some((b) => b.name === 'Green Acres Farm')) {
    done = true;
    loadDemo();
  }
  return <Redirect href="/" />;
}
