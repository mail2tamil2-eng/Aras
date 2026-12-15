import * as React from 'react';
import { CheckboxField, Chip, Input, SwitchField, Tabs, TabsContent, TabsList, TabsTrigger } from '@tamilarasan/aras-ui';
import { Callout } from '../shared/Callout';
import { COHORTS, DEPARTMENTS, DESIGNATIONS, LEARNERS, audienceMembers } from './sampleData';
import type { Audience } from './types';

type ListKey = 'cohorts' | 'departments' | 'designations';

const listMeta: Record<ListKey, { label: string; items: string[]; count: (v: string) => number }> = {
  cohorts: { label: 'Cohorts', items: COHORTS, count: (v) => LEARNERS.filter((l) => l.cohorts.includes(v)).length },
  departments: { label: 'Departments', items: DEPARTMENTS, count: (v) => LEARNERS.filter((l) => l.department === v).length },
  designations: { label: 'Designations', items: DESIGNATIONS, count: (v) => LEARNERS.filter((l) => l.designation === v).length },
};

const toggle = (xs: string[], v: string) => (xs.includes(v) ? xs.filter((x) => x !== v) : [...xs, v]);
const people = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`;

/**
 * Who gets the survey. Choices from every tab add up (people + cohorts + departments + designations),
 * and exclusions are removed at the end. "All learners" overrides the other tabs.
 */
// TODO(aras): candidate pattern. An audience picker will also be needed for courses and announcements.
export function AudiencePicker({ value, onChange, error }: { value: Audience; onChange: (a: Audience) => void; error?: string }) {
  const [peopleQuery, setPeopleQuery] = React.useState('');
  const [excludeQuery, setExcludeQuery] = React.useState('');
  const members = audienceMembers({ ...value, excluded: [] });
  const finalCount = audienceMembers(value).length;
  const set = (patch: Partial<Audience>) => onChange({ ...value, ...patch });

  const match = (q: string) => (l: (typeof LEARNERS)[number]) =>
    `${l.name} ${l.email}`.toLowerCase().includes(q.trim().toLowerCase());
  const chips: { label: string; remove: () => void }[] = value.all
    ? [{ label: 'All learners', remove: () => set({ all: false }) }]
    : [
        ...value.cohorts.map((c) => ({ label: `Cohort: ${c}`, remove: () => set({ cohorts: toggle(value.cohorts, c) }) })),
        ...value.departments.map((d) => ({
          label: `Department: ${d}`,
          remove: () => set({ departments: toggle(value.departments, d) }),
        })),
        ...value.designations.map((d) => ({
          label: `Designation: ${d}`,
          remove: () => set({ designations: toggle(value.designations, d) }),
        })),
        ...value.learners.map((id) => ({
          label: LEARNERS.find((l) => l.id === id)?.name ?? id,
          remove: () => set({ learners: toggle(value.learners, id) }),
        })),
      ];

  return (
    <div className="flex flex-col gap-[var(--aras-space-md)]">
      <SwitchField
        label="Send to all learners"
        description="Everyone in the workspace gets this survey. The other choices are turned off."
        checked={value.all}
        onCheckedChange={(all) => set({ all })}
      />

      {!value.all && (
        <Tabs defaultValue="cohorts" kind="pill">
          <TabsList aria-label="Choose the audience by" className="max-w-full">
            <TabsTrigger value="cohorts">Cohorts</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
            <TabsTrigger value="designations">Designations</TabsTrigger>
            <TabsTrigger value="people">People</TabsTrigger>
          </TabsList>
          {(Object.keys(listMeta) as ListKey[]).map((key) => (
            <TabsContent key={key} value={key} className="pt-[var(--aras-space-md)]">
              <fieldset className="grid gap-[var(--aras-space-xs)] sm:grid-cols-2">
                <legend className="sr-only">{listMeta[key].label}</legend>
                {listMeta[key].items.map((item) => (
                  <CheckboxField
                    key={item}
                    card
                    label={item}
                    meta={people(listMeta[key].count(item))}
                    checked={value[key].includes(item)}
                    onCheckedChange={() => set({ [key]: toggle(value[key], item) })}
                  />
                ))}
              </fieldset>
            </TabsContent>
          ))}
          <TabsContent value="people" className="flex flex-col gap-[var(--aras-space-sm)] pt-[var(--aras-space-md)]">
            <Input
              label="Find people"
              placeholder="Name or email"
              value={peopleQuery}
              onChange={(e) => setPeopleQuery(e.target.value)}
            />
            <fieldset className="flex max-h-72 flex-col gap-[var(--aras-space-2xs)] overflow-y-auto rounded-card border border-border p-[var(--aras-space-sm)]">
              <legend className="sr-only">People</legend>
              {LEARNERS.filter(match(peopleQuery)).map((l) => (
                <CheckboxField
                  key={l.id}
                  label={l.name}
                  description={`${l.email} · ${l.department}`}
                  checked={value.learners.includes(l.id)}
                  onCheckedChange={() => set({ learners: toggle(value.learners, l.id) })}
                />
              ))}
              {LEARNERS.filter(match(peopleQuery)).length === 0 && (
                <p className="p-[var(--aras-space-sm)] text-small text-fg-secondary">No one matches “{peopleQuery}”.</p>
              )}
            </fieldset>
          </TabsContent>
        </Tabs>
      )}

      <section
        aria-labelledby="audience-summary"
        className="flex flex-col gap-[var(--aras-space-sm)] rounded-card bg-surface-sunken p-[var(--aras-space-md)]"
      >
        <h3 id="audience-summary" className="text-small font-semibold text-fg">
          Sending to {people(finalCount)}
        </h3>
        {chips.length === 0 ? (
          <p className="text-small text-fg-secondary">Nobody yet. Choose cohorts, departments, designations or people above.</p>
        ) : (
          <ul className="flex flex-wrap gap-[var(--aras-space-xs)]">
            {chips.map((c) => (
              <li key={c.label}>
                <Chip size="sm" onRemove={c.remove} removeLabel={`Remove ${c.label}`}>
                  {c.label}
                </Chip>
              </li>
            ))}
          </ul>
        )}
        <p aria-live="polite" className="sr-only">
          Sending to {people(finalCount)}
        </p>
      </section>
      {error && (
        <Callout intent="danger" title="Choose who gets this survey">
          {error}
        </Callout>
      )}

      {members.length > 0 && (
        <details className="group rounded-card border border-border">
          <summary className="cursor-pointer rounded-card p-[var(--aras-space-md)] text-small font-medium text-fg focus-visible:outline-2 focus-visible:outline-focus">
            Exclude people (optional){value.excluded.length > 0 ? ` · ${value.excluded.length} excluded` : ''}
          </summary>
          <div className="flex flex-col gap-[var(--aras-space-sm)] px-[var(--aras-space-md)] pb-[var(--aras-space-md)]">
            <Input
              label="Find people in this audience"
              placeholder="Name or email"
              value={excludeQuery}
              onChange={(e) => setExcludeQuery(e.target.value)}
            />
            <fieldset className="flex max-h-60 flex-col gap-[var(--aras-space-2xs)] overflow-y-auto">
              <legend className="sr-only">People to exclude</legend>
              {members.filter(match(excludeQuery)).map((l) => (
                <CheckboxField
                  key={l.id}
                  label={l.name}
                  description={l.email}
                  checked={value.excluded.includes(l.id)}
                  onCheckedChange={() => set({ excluded: toggle(value.excluded, l.id) })}
                />
              ))}
            </fieldset>
          </div>
        </details>
      )}
    </div>
  );
}
