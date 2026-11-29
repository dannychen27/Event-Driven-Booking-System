import "../../../styles/shared/card.css";
import "../../../styles/events/event-card.css";
import "../../../styles/shared/card-metadata.css";
import "../../../styles/shared/card-buttons.css";
import "../../../styles/shared/skeleton-cards.css";
import Skeleton from "../Skeleton";

function MetadataRow({
  className = "",
  labelWidth,
  valueWidth,
  valueWidths,
  valueHeight = "1rem",
}: {
  className?: string;
  labelWidth: string;
  valueWidth: string;
  valueWidths?: string[];
  valueHeight?: string;
}) {
  return (
    <div className={`card-metadata-label ${className}`.trim()}>
      <div className="card-metadata-label__label">
        <Skeleton width={labelWidth} height="1rem" variant="text" />
      </div>
      <div className="card-metadata-label__value">
        {(valueWidths ?? [valueWidth]).map((width, index) => (
          <Skeleton
            key={index}
            width={width}
            height={valueHeight}
            variant="text"
          />
        ))}
      </div>
    </div>
  );
}

export default function EventCardSkeleton() {
  return (
    <div className="card event-card event-card-skeleton">
      <div className="event-card__image-wrapper">
        <Skeleton
          width="100%"
          height="auto"
          className="event-image event-card-skeleton__image"
        />
      </div>

      <div className="event-card-header">
        <h2 className="event-card-skeleton__title">
          <Skeleton width="92%" height="1.5rem" variant="text" />
          <Skeleton width="65%" height="1.5rem" variant="text" />
        </h2>
      </div>

      <div className="event-card-description event-card-skeleton__description">
        <Skeleton width="100%" height="1.6rem" variant="text" />
        <Skeleton width="100%" height="1.6rem" variant="text" />
        <Skeleton width="92%" height="1.6rem" variant="text" />
        <Skeleton width="100%" height="1.6rem" variant="text" />
        <Skeleton width="100%" height="1.6rem" variant="text" />
        <Skeleton width="88%" height="1.6rem" variant="text" />
        <Skeleton width="100%" height="1.6rem" variant="text" />
        <Skeleton width="100%" height="1.6rem" variant="text" />
        <Skeleton width="72%" height="1.6rem" variant="text" />
        <Skeleton width="58%" height="1.6rem" variant="text" />
      </div>

      <div className="event-card-details">
        <MetadataRow labelWidth="3.5rem" valueWidth="65%" />
        <MetadataRow labelWidth="4rem" valueWidth="80%" />
      </div>

      <MetadataRow
        className="event-card-skeleton__date"
        labelWidth="5rem"
        valueWidth="85%"
        valueWidths={["85%", "65%"]}
        valueHeight="1.5rem"
      />

      <MetadataRow
        className="event-card-skeleton__attendance"
        labelWidth="5rem"
        valueWidth="45%"
      />

      <Skeleton
        width="9rem"
        height="2.5rem"
        className="event-card-skeleton__action"
      />
    </div>
  );
}
