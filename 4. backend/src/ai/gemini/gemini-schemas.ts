const relativeDateVariant = (
  kinds: string[],
  numericField?: string,
  description?: string,
) => ({
  type: 'object',
  description,
  properties: {
    kind: { type: 'string', enum: kinds },
    ...(numericField ? { [numericField]: { type: 'integer' } } : {}),
  },
  required: numericField ? ['kind', numericField] : ['kind'],
  additionalProperties: false,
});

const RELATIVE_DATE_VARIANTS = [
  relativeDateVariant([
    'TODAY',
    'TOMORROW',
    'YESTERDAY',
    'THIS_WEEK',
    'NEXT_WEEK',
    'LAST_WEEK',
    'THIS_WEEKEND',
    'NEXT_WEEKEND',
    'WEEKEND',
    'THIS_MONTH',
    'NEXT_MONTH',
    'LAST_MONTH',
    'THIS_YEAR',
    'NEXT_YEAR',
    'LAST_YEAR',
    'THIS_DECADE',
    'NEXT_DECADE',
    'LAST_DECADE',
    'THIS_CENTURY',
    'NEXT_CENTURY',
    'LAST_CENTURY',
    'THIS_HOUR',
    'NEXT_HOUR',
    'LAST_HOUR',
    'RIGHT_NOW',
    'NEXT_BUSINESS_DAY',
    'PREVIOUS_BUSINESS_DAY',
  ]),
  relativeDateVariant(['HOURS_FROM_NOW', 'HOURS_AGO'], 'hours'),
  relativeDateVariant(['MINUTES_FROM_NOW', 'MINUTES_AGO'], 'minutes'),
  relativeDateVariant(['SECONDS_FROM_NOW', 'SECONDS_AGO'], 'seconds'),
  relativeDateVariant(
    [
      'DAYS_FROM_NOW',
      'DAYS_AGO',
      'BUSINESS_DAYS_FROM_NOW',
      'BUSINESS_DAYS_AGO',
    ],
    'days',
  ),
  relativeDateVariant(['WEEKS_FROM_NOW', 'WEEKS_AGO'], 'weeks'),
  relativeDateVariant(['MONTHS_FROM_NOW', 'MONTHS_AGO'], 'months'),
  relativeDateVariant(['YEARS_FROM_NOW', 'YEARS_AGO'], 'years'),
  {
    type: 'object',
    description:
      'A named weekday. Use occurrence THIS, NEXT, or LAST to match the user wording. Do not use numeric offset fields such as weeks or years for weekday occurrences.',
    properties: {
      kind: { type: 'string', enum: ['WEEKDAY'] },
      weekday: {
        type: 'string',
        enum: [
          'MONDAY',
          'TUESDAY',
          'WEDNESDAY',
          'THURSDAY',
          'FRIDAY',
          'SATURDAY',
          'SUNDAY',
        ],
      },
      occurrence: {
        type: 'string',
        description:
          'THIS for "this [weekday]", NEXT for "next [weekday]", LAST for "last [weekday]".',
        enum: ['THIS', 'NEXT', 'LAST'],
      },
    },
    required: ['kind', 'weekday', 'occurrence'],
    additionalProperties: false,
  },
];

export const EVENT_RANKING_SCHEMA = {
  type: 'OBJECT',
  properties: {
    eventIds: {
      type: 'ARRAY',
      items: { type: 'INTEGER' },
    },
  },
  required: ['eventIds'],
  propertyOrdering: ['eventIds'],
};

export const NATURAL_LANGUAGE_SEARCH_SCHEMA = {
  type: 'object',
  properties: {
    intent: { type: 'string' },
    startAfter: { type: 'string' },
    startBefore: { type: 'string' },
    relativeDate: {
      description:
        'A structured relative-date expression. Match exactly one of the supported variants.',
      anyOf: RELATIVE_DATE_VARIANTS,
    },
    includePastEvents: { type: 'boolean' },
    includeFutureEvents: { type: 'boolean' },
    timeOfDay: {
      type: 'array',
      items: {
        type: 'string',
        enum: ['EARLY_MORNING', 'MORNING', 'AFTERNOON', 'EVENING', 'NIGHT'],
      },
    },
    timeRange: {
      type: 'object',
      properties: {
        startTime: { type: 'string' },
        endTime: { type: 'string' },
      },
      propertyOrdering: ['startTime', 'endTime'],
    },
  },
  additionalProperties: false,
  propertyOrdering: [
    'intent',
    'startAfter',
    'startBefore',
    'relativeDate',
    'includePastEvents',
    'includeFutureEvents',
    'timeOfDay',
    'timeRange',
  ],
};
