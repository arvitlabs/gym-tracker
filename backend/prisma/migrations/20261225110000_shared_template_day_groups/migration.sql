BEGIN;

-- Retain existing day IDs and section order while separating the training focuses.
CREATE UNIQUE INDEX "PlanTemplateSection_dayId_name_key" ON "PlanTemplateSection" ("dayId", name);
CREATE UNIQUE INDEX "PlanTemplateSection_id_dayId_key" ON "PlanTemplateSection" (id, "dayId");

CREATE TABLE "PlanTemplateGroup" (
    id UUID PRIMARY KEY,
    "dayId" UUID NOT NULL REFERENCES "PlanTemplateDay"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    position INTEGER NOT NULL,
    focus TEXT NOT NULL,
    UNIQUE ("dayId", position),
    UNIQUE ("dayId", focus),
    UNIQUE (id, "dayId")
);

-- Split only the known draft. Preserve any other workout titles as a single group.
INSERT INTO "PlanTemplateGroup" (id, "dayId", position, focus)
SELECT gen_random_uuid(), s.id, g.position, g.focus
FROM "PlanTemplateDay" s
JOIN "PlanTemplate" t ON t.id = s."templateId"
CROSS JOIN LATERAL unnest(
    CASE WHEN t.key = 'PLAN_5DAY' AND t.version = 1 AND NOT t."isPublished"
              AND s.position = 1 AND s.focus = 'Chest + Abs'
         THEN ARRAY['Chest', 'Abs']
         ELSE ARRAY[s.focus]
    END
) WITH ORDINALITY AS g(focus, position);

ALTER TABLE "PlanTemplateDay" DROP COLUMN focus;

ALTER TABLE "PlanItem" ADD COLUMN "dayId" UUID, ADD COLUMN "groupId" UUID;
UPDATE "PlanItem" i SET "dayId" = s."dayId"
FROM "PlanTemplateSection" s WHERE i."sectionId" = s.id;

-- Only muscle slots belong to the focus groups. Fixed work and cues remain shared.
UPDATE "PlanItem" i SET "groupId" = d.id
FROM "MusclePart" p
JOIN "Muscle" m ON m.id = p."muscleId"
JOIN "PlanTemplateGroup" d ON d.focus = CASE m.code WHEN 'ABS' THEN 'Abs' WHEN 'CHEST' THEN 'Chest' ELSE m.name END
WHERE i."musclePartId" = p.id AND i."dayId" = d."dayId"
  AND i.type = 'SLOT';

ALTER TABLE "PlanItem" DROP CONSTRAINT "PlanItem_sectionId_fkey",
    ALTER COLUMN "dayId" SET NOT NULL,
    ADD CONSTRAINT "PlanItem_sectionId_dayId_fkey" FOREIGN KEY ("sectionId", "dayId")
        REFERENCES "PlanTemplateSection"(id, "dayId") ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CONSTRAINT "PlanItem_groupId_dayId_fkey" FOREIGN KEY ("groupId", "dayId")
        REFERENCES "PlanTemplateGroup"(id, "dayId") ON DELETE RESTRICT ON UPDATE RESTRICT;

CREATE INDEX "PlanItem_groupId_dayId_idx" ON "PlanItem" ("groupId", "dayId");

COMMIT;
