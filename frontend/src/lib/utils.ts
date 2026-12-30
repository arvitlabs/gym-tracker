import { createCn } from 'cn/config';

// Register the text sizes from styles.css. Without this, a text color placed
// after one of them is treated as a conflict and the size is removed.
export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'caption',
            'label',
            'body',
            'title',
            'brand',
            'display',
            'week-title',
            'week-meta',
            'week-focus',
          ],
        },
      ],
    },
  },
});
