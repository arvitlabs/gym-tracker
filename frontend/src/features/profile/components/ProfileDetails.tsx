import { useState, type FormEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  experiences,
  goals,
  profileErrors,
  saveProfile,
  toForm,
  type Profile,
  type ProfileErrors,
} from '../data/profile';
import ChoiceGroup from './ChoiceGroup';

const stats = [
  { key: 'height', label: 'Height · cm', inputMode: 'decimal' },
  { key: 'weight', label: 'Weight · kg', inputMode: 'decimal' },
  { key: 'age', label: 'Age', inputMode: 'numeric' },
] as const;
const place = (location: 'GYM' | 'HOME') =>
  location === 'GYM' ? 'Gym' : 'Home';

export default function ProfileDetails({
  userId,
  profile,
  online,
  onSaved,
}: {
  userId: string;
  profile: Profile;
  online: boolean;
  onSaved: (profile: Profile) => void;
}) {
  const [form, setForm] = useState(() => toForm(profile));
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  const changed = JSON.stringify(form) !== JSON.stringify(toForm(profile));
  const disabled = saving || !online;

  async function save(event: FormEvent) {
    event.preventDefault();
    if (disabled || !changed) return;
    const next = profileErrors(form);
    setErrors(next);
    setProblem('');
    const first = stats.find(({ key }) => next[key]);
    if (first) return document.getElementById(first.key)?.focus();
    setSaving(true);
    try {
      const saved = await saveProfile(userId, form);
      onSaved(saved);
      setForm(toForm(saved));
      toast.success('Profile saved.');
    } catch {
      setProblem('Could not save your profile. Your changes are still here.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={save} className="grid gap-5">
      <section className="flex items-center justify-between gap-3 rounded-2xl border border-workout-border bg-panel-workout p-4">
        <div className="min-w-0">
          <h2 className="text-label font-semibold tracking-wider text-workout-muted uppercase">
            Current plan
          </h2>
          <p className="font-display text-title font-bold uppercase">
            {profile.plan
              ? `${place(profile.plan.location)} ${profile.plan.trainingDays}-day split`
              : 'No active plan'}
          </p>
        </div>
        <Link
          to={profile.plan ? '/plan' : '/onboarding'}
          className="flex min-h-11 shrink-0 items-center gap-1 rounded-lg text-body font-semibold text-workout-accent focus-visible:outline-2 focus-visible:outline-workout-accent"
        >
          {profile.plan ? 'Go to plan' : 'Set up'}
          <ChevronRight aria-hidden className="size-5" />
        </Link>
      </section>
      <fieldset>
        <legend className="mb-2 text-label font-semibold tracking-wider text-workout-muted uppercase">
          Body stats
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {stats.map(({ key, label, inputMode }) => (
            <div
              key={key}
              className="min-w-0 rounded-2xl border border-workout-border bg-panel-workout px-3 pt-2.5 pb-1"
            >
              <label
                htmlFor={key}
                className="block text-label font-normal text-workout-muted"
              >
                {label}
              </label>
              <Input
                id={key}
                type="text"
                inputMode={inputMode}
                autoComplete="off"
                disabled={disabled}
                value={form[key]}
                aria-invalid={Boolean(errors[key])}
                aria-describedby={errors[key] ? key + '-error' : undefined}
                onChange={(event) => {
                  setForm({ ...form, [key]: event.target.value });
                  setErrors({ ...errors, [key]: undefined });
                }}
                className="-ml-1 h-11 w-[calc(100%+0.5rem)] rounded-lg border-transparent bg-transparent px-1 font-display text-title leading-none font-bold"
              />
            </div>
          ))}
        </div>
        {stats.map(
          ({ key }) =>
            errors[key] && (
              <p
                key={key}
                id={key + '-error'}
                className="mt-2 text-body text-red-300"
              >
                {errors[key]}
              </p>
            ),
        )}
      </fieldset>
      <ChoiceGroup
        label="Goal"
        value={form.goal}
        choices={goals}
        disabled={disabled}
        onChange={(goal) => setForm({ ...form, goal })}
      />
      <div className="grid gap-2">
        <ChoiceGroup
          label="Experience"
          value={form.experience}
          choices={experiences}
          disabled={disabled}
          onChange={(experience) => setForm({ ...form, experience })}
        />
        <p className="text-label font-normal text-workout-muted">
          Changing your details keeps your current plan and progress.
        </p>
      </div>
      <dl className="rounded-2xl border border-workout-border">
        {[
          ['Default location', place(profile.location)],
          ['Units', 'kg · cm'],
        ].map(([name, value]) => (
          <div
            key={name}
            className="flex min-h-12 items-center justify-between gap-3 border-workout-border px-4 py-2 not-first:border-t"
          >
            <dt className="text-body font-semibold">{name}</dt>
            <dd className="text-body text-workout-muted">{value}</dd>
          </div>
        ))}
      </dl>
      {problem && (
        <p role="alert" className="text-body text-red-300">
          {problem}
        </p>
      )}
      <Button
        type="submit"
        disabled={disabled || !changed}
        className="min-h-14 rounded-2xl font-display text-title font-bold uppercase"
      >
        {saving ? 'Saving…' : 'Save profile'}
      </Button>
    </form>
  );
}
