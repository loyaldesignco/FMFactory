-- Expand mockup_pins so a single hotspot carries the full spec sheet for
-- the artwork at that placement.

alter table public.mockup_pins
  add column finish text,            -- matte, gloss, satin, raised, flocked, ...
  add column substrate text,         -- e.g. "100% cotton", "ceramic", "kraft"
  add column placement_anchor text,  -- e.g. "from neckline", "from cuff", "centered"
  add column placement_offset_mm numeric,
  add column colors jsonb not null default '[]'::jsonb,
    -- shape: [{ "name": "...", "pantone": "...", "hex": "#rrggbb" }]
  add column approved_at timestamptz,
  add column approved_by uuid references public.profiles(id) on delete set null;

create index mockup_pins_approved_idx on public.mockup_pins(approved_at);
