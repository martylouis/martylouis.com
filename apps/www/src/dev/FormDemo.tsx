import { Button } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@repo/ui/components/radio-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@repo/ui/components/select";
import { Switch } from "@repo/ui/components/switch";
import { Textarea } from "@repo/ui/components/textarea";

const budgets = [
	{ label: "Under $5k", value: "small" },
	{ label: "$5k to $15k", value: "medium" },
	{ label: "Over $15k", value: "large" },
];

/** The shadcn form controls, hydrated, for the dev design system page. */
export function FormDemo() {
	return (
		<form className="max-w-xl" onSubmit={(e) => e.preventDefault()}>
			<FieldGroup>
				<Field>
					<FieldLabel htmlFor="ds-search">Alignment (md, 44px)</FieldLabel>
					<div className="flex gap-2" data-testid="align-md">
						<Input id="ds-search" type="search" placeholder="Search" />
						<Select items={budgets}>
							<SelectTrigger className="w-40">
								<SelectValue placeholder="Budget" />
							</SelectTrigger>
							<SelectContent>
								{budgets.map((b) => (
									<SelectItem key={b.value} value={b.value}>
										{b.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Button>Search</Button>
					</div>
				</Field>
				<Field>
					<FieldLabel htmlFor="ds-search-sm">Alignment (sm, 36px)</FieldLabel>
					<div className="flex gap-2" data-testid="align-sm">
						<Input id="ds-search-sm" type="search" placeholder="Search" className="h-9" />
						<Select items={budgets}>
							<SelectTrigger size="sm" className="w-40">
								<SelectValue placeholder="Budget" />
							</SelectTrigger>
							<SelectContent>
								{budgets.map((b) => (
									<SelectItem key={b.value} value={b.value}>
										{b.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Button size="sm">Search</Button>
					</div>
				</Field>
				<Field>
					<FieldLabel htmlFor="ds-name">Name</FieldLabel>
					<Input id="ds-name" placeholder="Ada Lovelace" />
				</Field>
				<Field>
					<FieldLabel htmlFor="ds-email">Email</FieldLabel>
					<Input id="ds-email" type="email" placeholder="you@example.com" />
					<FieldDescription>We reply within one working day.</FieldDescription>
				</Field>
				<Field data-invalid>
					<FieldLabel htmlFor="ds-phone">Phone (invalid)</FieldLabel>
					<Input id="ds-phone" aria-invalid defaultValue="12" />
					<FieldError>Enter a full phone number.</FieldError>
				</Field>
				<Field data-disabled>
					<FieldLabel htmlFor="ds-disabled">Disabled</FieldLabel>
					<Input id="ds-disabled" disabled placeholder="Not editable" />
				</Field>
				<Field>
					<FieldLabel>Budget</FieldLabel>
					<Select items={budgets}>
						<SelectTrigger className="w-full">
							<SelectValue placeholder="Choose a budget" />
						</SelectTrigger>
						<SelectContent>
							{budgets.map((b) => (
								<SelectItem key={b.value} value={b.value}>
									{b.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</Field>
				<Field>
					<FieldLabel htmlFor="ds-message">Message</FieldLabel>
					<Textarea id="ds-message" placeholder="Tell me about the project" />
				</Field>
				<FieldSet>
					<FieldLegend variant="label">Preferred contact</FieldLegend>
					<RadioGroup defaultValue="email" className="gap-0">
						{["email", "phone"].map((v) => (
							<Label key={v} className="choice-row capitalize">
								<RadioGroupItem value={v} />
								{v}
							</Label>
						))}
					</RadioGroup>
				</FieldSet>
				<div className="grid">
					<Label className="choice-row">
						<Checkbox defaultChecked />I agree to the privacy policy
					</Label>
					<Label className="choice-row">
						<Switch />
						Send me the newsletter
					</Label>
				</div>
			</FieldGroup>
		</form>
	);
}
