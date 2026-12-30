import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

export default function ChoiceGroup<T extends string>({
  label,
  value,
  choices,
  disabled,
  onChange,
}: {
  label: string;
  value: T;
  choices: [T, string][];
  disabled: boolean;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-label font-semibold tracking-wider text-workout-muted uppercase">
        {label}
      </legend>
      <ToggleButtonGroup
        exclusive
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(_, next: T | null) => {
          if (next) onChange(next);
        }}
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 1,
          '& .MuiToggleButtonGroup-grouped': {
            margin: 0,
            minHeight: 48,
            padding: '8px',
            border: '1.5px solid var(--color-workout-border-strong)',
            borderRadius: '14px',
            color: 'var(--color-workout-text)',
            backgroundColor: 'var(--color-panel-workout)',
            fontFamily: 'var(--font-body)',
            fontSize: 'var(--text-body)',
            fontWeight: 600,
            lineHeight: 1.25,
            textTransform: 'none',
          },
          '& .MuiToggleButtonGroup-grouped.Mui-selected, & .MuiToggleButtonGroup-grouped.Mui-selected:hover':
            {
              color: 'var(--color-workout-on-accent)',
              backgroundColor: 'var(--color-workout-accent)',
              borderColor: 'var(--color-workout-accent)',
            },
          '& .MuiToggleButtonGroup-grouped.Mui-disabled': { opacity: 0.6 },
          '& .MuiToggleButtonGroup-grouped.Mui-focusVisible': {
            outline: '2px solid var(--color-workout-text)',
            outlineOffset: '2px',
          },
        }}
      >
        {choices.map(([choice, text]) => (
          <ToggleButton key={choice} value={choice}>
            {text}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </fieldset>
  );
}
