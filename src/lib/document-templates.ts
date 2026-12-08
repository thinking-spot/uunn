/**
 * Document templates. This file holds only structure (which fields exist and how
 * the markdown is assembled); every visible string — template names, field
 * labels, placeholders, and the headings written into generated documents —
 * lives in the `templates` namespace of the message files, so documents come
 * out in the user's language.
 */

export type TemplateFieldType = 'text' | 'textarea';

export interface TemplateFieldDef {
    id: string;
    type: TemplateFieldType;
    required?: boolean;
}

/** Looks up a string in `templates.<id>.md`, with optional {placeholders}. */
export type TemplateText = (key: string, values?: Record<string, string | number>) => string;

export interface TemplateContext {
    /** Strings for this template's generated markdown (`templates.<id>.md.*`). */
    t: TemplateText;
    /** Shared strings (`templates.common.*`): "to", "date". */
    c: TemplateText;
    /** Today's date, formatted for the active language. */
    date: string;
}

export interface DocumentTemplateDef {
    id: string;
    fields: TemplateFieldDef[];
    generateMarkdown: (title: string, values: Record<string, string>, ctx: TemplateContext) => string;
}

function section(heading: string, content: string): string {
    if (!content.trim()) return '';
    return `## ${heading}\n${content.trim()}\n`;
}

function numbered(text: string | undefined): string {
    return (text || '')
        .split('\n')
        .filter((line) => line.trim())
        .map((line, i) => `${i + 1}. ${line.trim()}`)
        .join('\n');
}

export const TEMPLATES: DocumentTemplateDef[] = [
    {
        id: 'basic',
        fields: [
            { id: 'setting', type: 'textarea' },
            { id: 'problem', type: 'textarea' },
            { id: 'solution', type: 'textarea' },
            { id: 'ideal_outcome', type: 'textarea' },
            { id: 'proposed_action', type: 'textarea' },
            { id: 'parties', type: 'text' },
            { id: 'timeline', type: 'text' },
        ],
        generateMarkdown: (title, v, { t }) => [
            `# ${title}\n`,
            section(t('setting'), v.setting || ''),
            section(t('problem'), v.problem || ''),
            section(t('solution'), v.solution || ''),
            section(t('idealOutcome'), v.ideal_outcome || ''),
            section(t('proposedAction'), v.proposed_action || ''),
            section(t('parties'), v.parties || ''),
            section(t('timeline'), v.timeline || ''),
        ].filter(Boolean).join('\n'),
    },
    {
        id: 'collective-demand',
        fields: [
            { id: 'employer_name', type: 'text' },
            { id: 'demands', type: 'textarea', required: true },
            { id: 'justification', type: 'textarea', required: true },
            { id: 'deadline', type: 'text' },
            { id: 'signatories', type: 'textarea' },
        ],
        generateMarkdown: (title, v, { t, c, date }) => [
            `# ${title}\n`,
            `**${c('to')}:** ${v.employer_name || t('employerFallback')}\n`,
            `**${c('date')}:** ${date}\n`,
            section(t('demands'), v.demands || ''),
            section(t('justification'), v.justification || ''),
            v.deadline ? `## ${t('deadline')}\n${v.deadline}\n` : '',
            section(t('signatories'), v.signatories || ''),
        ].filter(Boolean).join('\n'),
    },
    {
        id: 'safety-grievance',
        fields: [
            { id: 'hazard_description', type: 'textarea', required: true },
            { id: 'location', type: 'text', required: true },
            { id: 'date_observed', type: 'text' },
            { id: 'previous_reports', type: 'textarea' },
            { id: 'requested_remedy', type: 'textarea', required: true },
            { id: 'regulatory_references', type: 'textarea' },
        ],
        generateMarkdown: (title, v, { t, date }) => [
            `# ${title}\n`,
            `**${t('dateFiled')}:** ${date}\n`,
            section(t('hazard'), v.hazard_description || ''),
            v.location ? `## ${t('location')}\n${v.location}\n` : '',
            v.date_observed ? `## ${t('dateObserved')}\n${v.date_observed}\n` : '',
            section(t('previousReports'), v.previous_reports || ''),
            section(t('remedy'), v.requested_remedy || ''),
            section(t('regulatory'), v.regulatory_references || ''),
        ].filter(Boolean).join('\n'),
    },
    {
        id: 'petition',
        fields: [
            { id: 'current_policy', type: 'textarea', required: true },
            { id: 'proposed_change', type: 'textarea', required: true },
            { id: 'rationale', type: 'textarea', required: true },
            { id: 'supporting_evidence', type: 'textarea' },
        ],
        generateMarkdown: (title, v, { t, c, date }) => [
            `# ${t('petition', { title })}\n`,
            `**${c('date')}:** ${date}\n`,
            section(t('currentPolicy'), v.current_policy || ''),
            section(t('proposedChange'), v.proposed_change || ''),
            section(t('rationale'), v.rationale || ''),
            section(t('evidence'), v.supporting_evidence || ''),
            `## ${t('signatures')}\n\n| # | ${t('colName')} | ${t('colDate')} |\n|---|------|------|\n| 1 | | |\n| 2 | | |\n| 3 | | |\n`,
        ].filter(Boolean).join('\n'),
    },
    {
        id: 'union-survey',
        fields: [
            { id: 'survey_purpose', type: 'textarea', required: true },
            { id: 'questions', type: 'textarea', required: true },
            { id: 'anonymity_note', type: 'text' },
            { id: 'response_deadline', type: 'text' },
        ],
        generateMarkdown: (title, v, { t, c, date }) => [
            `# ${title}\n`,
            `**${c('date')}:** ${date}\n`,
            v.anonymity_note ? `> ${v.anonymity_note}\n` : `> ${t('anonymityDefault')}\n`,
            section(t('purpose'), v.survey_purpose || ''),
            `## ${t('questions')}\n${numbered(v.questions) || t('questionsFallback')}\n`,
            v.response_deadline ? `## ${t('deadline')}\n${v.response_deadline}\n` : '',
        ].filter(Boolean).join('\n'),
    },
    {
        id: 'meeting-request',
        fields: [
            { id: 'recipient', type: 'text', required: true },
            { id: 'meeting_purpose', type: 'textarea', required: true },
            { id: 'proposed_dates', type: 'text' },
            { id: 'proposed_location', type: 'text' },
            { id: 'attendees', type: 'textarea' },
            { id: 'agenda_items', type: 'textarea' },
        ],
        generateMarkdown: (title, v, { t, c, date }) => {
            const agendaList = numbered(v.agenda_items);
            return [
                `# ${title}\n`,
                `**${c('to')}:** ${v.recipient || t('recipientFallback')}\n`,
                `**${c('date')}:** ${date}\n`,
                section(t('purpose'), v.meeting_purpose || ''),
                v.proposed_dates ? `## ${t('proposedDates')}\n${v.proposed_dates}\n` : '',
                v.proposed_location ? `## ${t('location')}\n${v.proposed_location}\n` : '',
                section(t('attendees'), v.attendees || ''),
                agendaList ? `## ${t('agenda')}\n${agendaList}\n` : '',
            ].filter(Boolean).join('\n');
        },
    },
    {
        id: 'delegation',
        fields: [
            { id: 'delegator_names', type: 'textarea', required: true },
            { id: 'representative_names', type: 'textarea', required: true },
            { id: 'scope', type: 'textarea', required: true },
            { id: 'duration', type: 'text' },
            { id: 'conditions', type: 'textarea' },
        ],
        generateMarkdown: (title, v, { t, c, date }) => [
            `# ${title}\n`,
            `**${c('date')}:** ${date}\n`,
            section(t('delegators'), v.delegator_names || ''),
            section(t('representatives'), v.representative_names || ''),
            section(t('scope'), v.scope || ''),
            v.duration ? `## ${t('period')}\n${v.duration}\n` : '',
            section(t('conditions'), v.conditions || ''),
        ].filter(Boolean).join('\n'),
    },
    {
        id: 'strike-notice',
        fields: [
            { id: 'employer_name', type: 'text', required: true },
            { id: 'strike_date', type: 'text', required: true },
            { id: 'strike_duration', type: 'text' },
            { id: 'reasons', type: 'textarea', required: true },
            { id: 'prior_negotiations', type: 'textarea' },
        ],
        generateMarkdown: (title, v, { t, c, date }) => [
            `# ${title}\n`,
            `**${c('to')}:** ${v.employer_name || t('employerFallback')}\n`,
            `**${t('dateIssued')}:** ${date}\n`,
            `**${t('plannedDate')}:** ${v.strike_date || t('tbd')}\n`,
            v.strike_duration ? `**${t('duration')}:** ${v.strike_duration}\n` : '',
            '',
            section(t('reasons'), v.reasons || ''),
            section(t('prior'), v.prior_negotiations || ''),
            `---\n`,
            `${t('disclaimer')}\n`,
        ].filter(Boolean).join('\n'),
    },
    {
        id: 'union-alliance',
        fields: [
            { id: 'alliance_name', type: 'text', required: true },
            { id: 'participating_unions', type: 'textarea', required: true },
            { id: 'shared_objectives', type: 'textarea', required: true },
            { id: 'coordination_plan', type: 'textarea' },
            { id: 'communication_channels', type: 'textarea' },
        ],
        generateMarkdown: (title, v, { t, c, date }) => [
            `# ${title}\n`,
            `**${t('alliance')}:** ${v.alliance_name || t('allianceFallback')}\n`,
            `**${c('date')}:** ${date}\n`,
            section(t('participating'), v.participating_unions || ''),
            section(t('objectives'), v.shared_objectives || ''),
            section(t('plan'), v.coordination_plan || ''),
            section(t('channels'), v.communication_channels || ''),
        ].filter(Boolean).join('\n'),
    },
];

export function getTemplate(id: string): DocumentTemplateDef | undefined {
    return TEMPLATES.find(t => t.id === id);
}

export const FORMALIZE_PROMPT = `You are a union attorney with experience at all levels of organizing. Review this hard-working person's draft of a document for collective action. Then, prepare a formalized version to be used for collective organizing under Section 7 of the National Labor Relations Act (NLRA) to engage in "concerted activity" -- acting together with co-workers to improve wages, benefits, or working conditions without a formal union. These rights include discussing pay, signing petitions, and organizing, and employers cannot legally retaliate for these actions.

Key Rights for Non-Union Employees (Section 7 Rights):
- Discussing Conditions: You have the right to talk with coworkers about wages, hours, and working conditions, including on social media.
- Concerted Activity: You can act together to improve your workplace, such as complaining to a manager as a group, even if no union exists.
- Distributing Information: You may distribute literature or wear union buttons/T-shirts in non-work areas during non-work time (e.g., break rooms).
- Protection from Retaliation: Employers cannot fire, discipline, or threaten employees for engaging in these protected activities.
- Weingarten Rights: While primarily for union members, some protections exist regarding having a coworker present during disciplinary interviews, though this is less robust without a union.

Instructions:
- Return the formalized document in clean markdown format.
- Use professional, legally sound language appropriate for formal labor communications.
- Preserve all factual details from the original draft.
- Add appropriate legal references and structure where applicable.
- Do NOT add legal advice disclaimers unless the document type warrants it (e.g., strike notices).
- Write the formalized document in the same language as the draft (for example, a draft in Spanish gets a Spanish document).
- Return ONLY the document content, no conversational filler.

--- DRAFT DOCUMENT ---
`;
