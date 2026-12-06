import {
	Accordion,
	AccordionItem,
	AccordionPanel,
	AccordionTrigger,
} from "@repo/ui/components/accordion";
import { Avatar, AvatarFallback } from "@repo/ui/components/avatar";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/components/card";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from "@repo/ui/components/dialog";
import { buttonVariants } from "@repo/ui/lib/button-variants";

/** The React components, hydrated, for the dev design system page. */
export function InteractiveDemo() {
	return (
		<div className="grid gap-8 md:grid-cols-2">
			<div className="space-y-4">
				<h3 className="text-lg font-semibold">Button</h3>
				<div className="flex flex-wrap gap-3">
					<Button>Primary</Button>
					<Button variant="outline">Outline</Button>
					<Button disabled>Disabled</Button>
				</div>
				<h3 className="text-lg font-semibold">Dialog</h3>
				<Dialog>
					<DialogTrigger className={buttonVariants({ variant: "outline" })}>
						Open dialog
					</DialogTrigger>
					<DialogContent>
						<DialogTitle>Dialog title</DialogTitle>
						<DialogDescription>
							A Base UI dialog with focus trap and Escape to close.
						</DialogDescription>
						<DialogClose className={buttonVariants({ className: "mt-6" })}>Close</DialogClose>
					</DialogContent>
				</Dialog>
				<h3 className="text-lg font-semibold">Badge and Avatar (React)</h3>
				<div className="flex items-center gap-3">
					<Badge>Default</Badge>
					<Badge variant="secondary">Secondary</Badge>
					<Avatar size="lg">
						<AvatarFallback>MT</AvatarFallback>
					</Avatar>
				</div>
			</div>
			<div className="space-y-4">
				<h3 className="text-lg font-semibold">Card (React)</h3>
				<Card>
					<CardHeader>
						<CardTitle>Card title</CardTitle>
						<CardDescription>Card description</CardDescription>
					</CardHeader>
					<CardContent>Card content uses the shared card variants.</CardContent>
				</Card>
				<h3 className="text-lg font-semibold">Accordion</h3>
				<Accordion>
					{["First", "Second"].map((label) => (
						<AccordionItem key={label} value={label}>
							<AccordionTrigger>{label} question</AccordionTrigger>
							<AccordionPanel>The answer to the {label.toLowerCase()} question.</AccordionPanel>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</div>
	);
}
