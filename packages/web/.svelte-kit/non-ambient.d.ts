
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	type MatcherParam<M> = M extends (param : string) => param is (infer U extends string) ? U : string;

	export interface AppTypes {
		RouteId(): "/" | "/lifts" | "/lifts/[lift_id]" | "/login" | "/sessions" | "/sessions/[day_num]" | "/today";
		RouteParams(): {
			"/lifts/[lift_id]": { lift_id: string };
			"/sessions/[day_num]": { day_num: string }
		};
		LayoutParams(): {
			"/": { lift_id?: string; day_num?: string };
			"/lifts": { lift_id?: string };
			"/lifts/[lift_id]": { lift_id: string };
			"/login": Record<string, never>;
			"/sessions": { day_num?: string };
			"/sessions/[day_num]": { day_num: string };
			"/today": Record<string, never>
		};
		Pathname(): "/" | "/lifts" | `/lifts/${string}` & {} | "/login" | "/sessions" | `/sessions/${string}` & {} | "/today";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): string & {};
	}
}