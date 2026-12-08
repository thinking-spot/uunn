import type { ArticleTranslation, CategoryId } from "..";
import { authorizationCards } from "./authorization-cards";
import { buildingAnOrganizingCommittee } from "./building-an-organizing-committee";
import { concertedActivity } from "./concerted-activity";
import { demandLetters } from "./demand-letters";
import { filingAnNlrbCharge } from "./filing-an-nlrb-charge";
import { findingProBonoLawyers } from "./finding-pro-bono-lawyers";
import { goingPublic } from "./going-public";
import { havingOrganizingConversations } from "./having-organizing-conversations";
import { informalVsFormalUnions } from "./informal-vs-formal-unions";
import { mappingYourWorkplace } from "./mapping-your-workplace";
import { nlraSection7 } from "./nlra-section-7";
import { petitionTemplates } from "./petition-templates";
import { retaliationProtections } from "./retaliation-protections";
import { unionConstitution } from "./union-constitution";
import { weingartenRights } from "./weingarten-rights";
import { whatToDoIfFired } from "./what-to-do-if-fired";

/** Spanish category text. */
export const categoryTranslations: Record<CategoryId, { title: string; description: string }> = {
    "know-your-rights": {
        title: "Conoce tus derechos",
        description: "Comprende las protecciones legales que respaldan tu derecho a organizarte.",
    },
    "how-to-organize": {
        title: "Cómo organizarse",
        description: "Guías paso a paso para construir poder en tu lugar de trabajo.",
    },
    "legal-aid": {
        title: "Ayuda legal",
        description: "Encuentra abogados, presenta cargos y protégete legalmente.",
    },
    templates: {
        title: "Plantillas",
        description: "Documentos listos para usar: peticiones, cartas de demandas y más.",
    },
};

/** Spanish article text, keyed by article slug. Add each translated article here. */
export const articleTranslations: Record<string, ArticleTranslation> = {
    "authorization-cards": authorizationCards,
    "building-an-organizing-committee": buildingAnOrganizingCommittee,
    "concerted-activity": concertedActivity,
    "demand-letters": demandLetters,
    "filing-an-nlrb-charge": filingAnNlrbCharge,
    "finding-pro-bono-lawyers": findingProBonoLawyers,
    "going-public": goingPublic,
    "having-organizing-conversations": havingOrganizingConversations,
    "informal-vs-formal-unions": informalVsFormalUnions,
    "mapping-your-workplace": mappingYourWorkplace,
    "nlra-section-7": nlraSection7,
    "petition-templates": petitionTemplates,
    "retaliation-protections": retaliationProtections,
    "union-constitution": unionConstitution,
    "weingarten-rights": weingartenRights,
    "what-to-do-if-fired": whatToDoIfFired,
};
