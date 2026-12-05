import { getCalApi } from "@calcom/embed-react";
import { Button } from "@repo/ui/components/button";
import { CalendarPlus } from "lucide-react";
import { useEffect, type ReactNode } from "react";

/** Opens the Cal.com discovery call booking in a popup. */
export function CalPopup({ children }: { children: ReactNode }) {
	useEffect(() => {
		(async function () {
			const cal = await getCalApi({ namespace: "discovery" });
			cal("ui", {
				cssVarsPerTheme: {
					light: { "cal-brand": "#292929" },
					dark: { "cal-brand": "#fafafa" },
				},
				hideEventTypeDetails: false,
				layout: "month_view",
			});
		})().catch((error) => {
			console.error("Failed to initialize Cal.com:", error);
		});
	}, []);
	return (
		<Button
			size="lg"
			data-cal-namespace="discovery"
			data-cal-link="martylouis/discovery"
			data-cal-config='{"layout":"month_view"}'
		>
			<CalendarPlus aria-hidden="true" />
			{children}
		</Button>
	);
}
