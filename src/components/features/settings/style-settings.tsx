import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ACCENT_COLORS,
  CODE_THEMES,
  DOCUMENT_STYLES,
  MARGINS,
  ORIENTATIONS,
  PAPER_SIZES,
  SPACINGS,
  TEXT_SIZES,
} from "@/constants/document-styles";
import { PDF_FONTS } from "@/constants/pdf";
import { cn } from "@/lib/utils";
import { useMarkdownPDF } from "@/providers/markdown-pdf-provider";
import type { PDFFontFamily } from "@/types/pdf";

/** Radix Select has no empty value, so this stands for "no separate heading font". */
const SAME_AS_TEXT = "same";

const FONTS = Object.entries(PDF_FONTS) as [PDFFontFamily, (typeof PDF_FONTS)[PDFFontFamily]][];

interface FontSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  allowSame?: boolean;
}

function FontSelect({ id, label, value, onChange, allowSame }: FontSelectProps) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {allowSame && <SelectItem value={SAME_AS_TEXT}>Same as text</SelectItem>}
          {FONTS.map(([key, font]) => (
            <SelectItem key={key} value={key}>
              {font.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

interface ChoiceProps<T extends string> {
  label: string;
  options: Record<T, { label: string }>;
  value: T;
  onChange: (value: T) => void;
}

function Choice<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {(Object.keys(options) as T[]).map((key) => (
          <Button
            key={key}
            size="sm"
            variant={value === key ? "default" : "outline"}
            aria-pressed={value === key}
            onClick={() => onChange(key)}
          >
            {options[key].label}
          </Button>
        ))}
      </div>
    </Field>
  );
}

export function StyleSettings() {
  const { settings, updateSetting } = useMarkdownPDF();
  const style = DOCUMENT_STYLES[settings.style];
  const accent = settings.accentColor || style.accent;

  return (
    <FieldGroup className="gap-4">
      <FieldDescription>
        Fine-tune the style picked above the preview. Picking another style replaces the fonts, accent colour, code blocks
        and justification.
      </FieldDescription>

      <FontSelect
        id="setting-font-field"
        label="Text font"
        value={settings.fontFamily}
        onChange={(value) => updateSetting("fontFamily", value as PDFFontFamily)}
      />
      <FontSelect
        id="setting-heading-font-field"
        label="Heading font"
        allowSame
        value={settings.headingFont || SAME_AS_TEXT}
        onChange={(value) => updateSetting("headingFont", value === SAME_AS_TEXT ? "" : (value as PDFFontFamily))}
      />

      <Field>
        <FieldLabel htmlFor="setting-accent-field">Accent colour</FieldLabel>
        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Accent colour ${color}`}
              aria-pressed={accent === color}
              onClick={() => updateSetting("accentColor", color)}
              style={{ backgroundColor: color }}
              className={cn(
                "size-7 cursor-pointer rounded-full border border-border",
                accent === color && "ring-2 ring-ring ring-offset-2 ring-offset-background",
              )}
            />
          ))}
          <input
            id="setting-accent-field"
            type="color"
            value={accent}
            onChange={(e) => updateSetting("accentColor", e.target.value)}
            className="h-8 w-11 cursor-pointer rounded-md border border-input bg-background"
          />
          {settings.accentColor && (
            <Button size="sm" variant="ghost" onClick={() => updateSetting("accentColor", "")}>
              Reset
            </Button>
          )}
        </div>
      </Field>

      <Choice
        label="Text size"
        options={TEXT_SIZES}
        value={settings.textSize}
        onChange={(value) => updateSetting("textSize", value)}
      />
      <Choice
        label="Line spacing"
        options={SPACINGS}
        value={settings.spacing}
        onChange={(value) => updateSetting("spacing", value)}
      />
      <Choice
        label="Paper size"
        options={PAPER_SIZES}
        value={settings.paperSize}
        onChange={(value) => updateSetting("paperSize", value)}
      />
      <Choice
        label="Orientation"
        options={ORIENTATIONS}
        value={settings.orientation}
        onChange={(value) => updateSetting("orientation", value)}
      />
      <Choice
        label="Page margins"
        options={MARGINS}
        value={settings.margins}
        onChange={(value) => updateSetting("margins", value)}
      />
      <Choice
        label="Code blocks"
        options={CODE_THEMES}
        value={settings.codeTheme}
        onChange={(value) => updateSetting("codeTheme", value)}
      />

      <div className="flex items-center gap-2">
        <Checkbox
          id="setting-justify"
          checked={settings.justify}
          onCheckedChange={(checked) => updateSetting("justify", checked === true)}
        />
        <Label htmlFor="setting-justify" className="cursor-pointer">
          Justify text
        </Label>
      </div>
    </FieldGroup>
  );
}
