const samplePlans = {
  Gym: {
    4: [
      ['Upper body A', 5],
      ['Lower body A', 5],
      ['Upper body B', 5],
      ['Lower body B', 5],
    ],
    5: [
      ['Chest & triceps', 5],
      ['Back & biceps', 5],
      ['Legs', 5],
      ['Shoulders & core', 5],
      ['Full body', 4],
    ],
  },
  Home: {
    4: [
      ['Upper body', 5],
      ['Lower body', 5],
      ['Core & back', 4],
      ['Full body', 5],
    ],
    5: [
      ['Push · chest & arms', 5],
      ['Legs & glutes', 5],
      ['Core', 4],
      ['Back & posture', 4],
      ['Full body', 5],
    ],
  },
} as const;

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const trainingDays = { 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4] };

export function getSamplePlanResult(
  location: keyof typeof samplePlans,
  days: 4 | 5,
) {
  const exercises = samplePlans[location][days];
  return {
    title: `${location} ${days}-day`,
    style: location === 'Gym' ? 'split' : 'bodyweight',
    equipment: location === 'Gym' ? 'full gym' : 'no equipment',
    week: weekdays.map((weekday, index) => {
      const trainingIndex = trainingDays[days].indexOf(index);
      const item = exercises[trainingIndex];
      return {
        weekday,
        label: item ? `Day ${trainingIndex + 1}` : 'Rest',
        focus: item?.[0] ?? 'Rest & recover',
        exerciseCount: item?.[1] ?? null,
      };
    }),
  };
}
