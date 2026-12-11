import { useId } from "react";
import "../../styles/errors/empty-state.css";

export type EmptyStateVariant = "events" | "venues" | "bookings";

export type EmptyStateProps = {
	variant: EmptyStateVariant;
	title: string;
	description: string;
};

function EmptyStateIllustration({ variant }: { variant: EmptyStateVariant }) {
	if (variant === "events") {
		return (
			<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
				<rect
					x="35"
					y="19"
					width="110"
					height="86"
					rx="12"
					fill="currentColor"
					opacity="0.12"
				/>
				<rect
					x="43"
					y="29"
					width="94"
					height="68"
					rx="7"
					fill="currentColor"
					opacity="0.12"
				/>
				<path
					d="M35 43H145"
					stroke="currentColor"
					strokeWidth="5"
					opacity="0.55"
				/>
				<path
					d="M61 14V28M119 14V28"
					stroke="currentColor"
					strokeWidth="5"
					strokeLinecap="round"
				/>
				<rect
					x="57"
					y="55"
					width="13"
					height="13"
					rx="3"
					fill="currentColor"
					opacity="0.65"
				/>
				<rect
					x="83"
					y="55"
					width="13"
					height="13"
					rx="3"
					fill="currentColor"
					opacity="0.35"
				/>
				<rect
					x="109"
					y="55"
					width="13"
					height="13"
					rx="3"
					fill="currentColor"
					opacity="0.35"
				/>
				<path
					d="M57 81H95"
					stroke="currentColor"
					strokeWidth="4"
					strokeLinecap="round"
					opacity="0.5"
				/>
				<circle cx="145" cy="83" r="17" fill="currentColor" opacity="0.2" />
				<path
					d="M145 75V91M137 83H153"
					stroke="currentColor"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</svg>
		);
	}

	if (variant === "venues") {
		return (
			<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path
					d="M29 103H151"
					stroke="currentColor"
					strokeWidth="4"
					strokeLinecap="round"
					opacity="0.35"
				/>
				<rect
					x="47"
					y="24"
					width="86"
					height="79"
					rx="8"
					fill="currentColor"
					opacity="0.13"
				/>
				<path
					d="M63 24V15H117V24"
					stroke="currentColor"
					strokeWidth="4"
					strokeLinejoin="round"
					opacity="0.55"
				/>
				<rect
					x="60"
					y="39"
					width="15"
					height="15"
					rx="3"
					fill="currentColor"
					opacity="0.5"
				/>
				<rect
					x="82"
					y="39"
					width="15"
					height="15"
					rx="3"
					fill="currentColor"
					opacity="0.25"
				/>
				<rect
					x="105"
					y="39"
					width="15"
					height="15"
					rx="3"
					fill="currentColor"
					opacity="0.5"
				/>
				<rect
					x="60"
					y="63"
					width="15"
					height="15"
					rx="3"
					fill="currentColor"
					opacity="0.25"
				/>
				<rect
					x="105"
					y="63"
					width="15"
					height="15"
					rx="3"
					fill="currentColor"
					opacity="0.25"
				/>
				<path
					d="M81 103V78H99V103"
					stroke="currentColor"
					strokeWidth="4"
					opacity="0.65"
				/>
				<circle cx="139" cy="31" r="13" fill="currentColor" opacity="0.2" />
				<path
					d="M139 25V37M133 31H145"
					stroke="currentColor"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
			</svg>
		);
	}

	return (
		<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M42 34H138C144 34 149 39 149 45V83C149 89 144 94 138 94H42C36 94 31 89 31 83V45C31 39 36 34 42 34Z"
				fill="currentColor"
				opacity="0.13"
			/>
			<path
				d="M42 34H138C144 34 149 39 149 45V83C149 89 144 94 138 94H42C36 94 31 89 31 83V45C31 39 36 34 42 34Z"
				stroke="currentColor"
				strokeWidth="3"
				opacity="0.65"
			/>
			<path
				d="M31 52H149"
				stroke="currentColor"
				strokeWidth="3"
				strokeDasharray="5 5"
				opacity="0.5"
			/>
			<path
				d="M31 76H149"
				stroke="currentColor"
				strokeWidth="3"
				strokeDasharray="5 5"
				opacity="0.5"
			/>
			<circle cx="90" cy="64" r="17" fill="currentColor" opacity="0.2" />
			<path
				d="M83 64L88 69L98 58"
				stroke="currentColor"
				strokeWidth="3.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M53 23L58 15M127 23L122 15"
				stroke="currentColor"
				strokeWidth="3"
				strokeLinecap="round"
				opacity="0.45"
			/>
		</svg>
	);
}

export default function EmptyState({
	variant,
	title,
	description
}: EmptyStateProps) {
	const titleId = useId();
	const descriptionId = useId();

	return (
		<section
			className={`empty-state empty-state--${variant}`}
			aria-labelledby={titleId}
			aria-describedby={descriptionId}
		>
			<div className="empty-state__illustration" aria-hidden="true">
				<EmptyStateIllustration variant={variant} />
			</div>

			<div className="empty-state__content">
				<h2 id={titleId} className="empty-state__title">
					{title}
				</h2>
				<p id={descriptionId} className="empty-state__description">
					{description}
				</p>
			</div>
		</section>
	);
}
