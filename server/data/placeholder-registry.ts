import type { BackendPlaceholder, BackendPlaceholderMeta, BackendPlaceholderResponse } from '../../shared/types/placeholder'

/**
 * Hardcoded placeholder registry extracted from PropertyContextBuilder and its
 * concern traits. This spoofs the Laravel GET /placeholders endpoint until
 * GraphQL is wired.
 *
 * Source: php/PdfTemplates/ContextBuilders/Concerns/Builds*Context.php
 */

const s = (label: string, description?: string): BackendPlaceholderMeta =>
  ({ label, value_type: 'string', ...(description ? { description } : {}) })
const ml = (label: string): BackendPlaceholderMeta =>
  ({ label, value_type: 'multiline' })
const m = (label: string): BackendPlaceholderMeta =>
  ({ label, value_type: 'money' })
const d = (label: string): BackendPlaceholderMeta =>
  ({ label, value_type: 'date' })
const n = (label: string): BackendPlaceholderMeta =>
  ({ label, value_type: 'number' })
const p = (label: string): BackendPlaceholderMeta =>
  ({ label, value_type: 'percent' })
const b = (label: string): BackendPlaceholderMeta =>
  ({ label, value_type: 'boolean' })

const addressItems: Record<string, BackendPlaceholderMeta> = {
  address: s('Adres'),
  postal_code: s('Postcode'),
  city: s('Plaats'),
}

const personItems: Record<string, BackendPlaceholderMeta> = {
  name: s('Naam'),
  formal_name: s('Formele naam'),
  date_of_birth: d('Geboortedatum'),
  place_of_birth: s('Geboorteplaats'),
  ...addressItems,
  country: s('Land'),
}

const partyItems: Record<string, BackendPlaceholderMeta> = {
  ...personItems,
  name_initials: s('Initialen'),
  is_company: b('Is bedrijf'),
  company_type_document: s('Bedrijfsvorm (voor document)'),
  company_authority: s('Handelsregister'),
  identification_number: s('Identificatienummer'),
}

const signatoryItems: Record<string, BackendPlaceholderMeta> = {
  signatory_name: s('Naam ondertekenaar'),
  signatory_role: s('Functie ondertekenaar'),
}

function col(label: string, items: Record<string, BackendPlaceholderMeta>, exampleCount = 3): BackendPlaceholderMeta & { items: Record<string, BackendPlaceholderMeta>; example_count: number } {
  return { label, value_type: 'collection', items, example_count: exampleCount }
}

function toBackend(key: string, meta: BackendPlaceholderMeta): BackendPlaceholder {
  return { key, path_expression: key, ...meta } as BackendPlaceholder
}

// ─── Common (BaseContextBuilder) ──────────────────────────────────────────────
const commonPlaceholders: BackendPlaceholder[] = [
  toBackend('date.today', d('Dagtekening (Vandaag)')),
  toBackend('template.version', s('Template versie')),
]

// ─── Property ─────────────────────────────────────────────────────────────────
const propertyPlaceholders: BackendPlaceholder[] = [
  toBackend('property.title_full', s('Volledige titel')),
  toBackend('property.title_full_wrapped', ml('Volledige titel (wrapped)')),
  toBackend('property.image_url', s('Foto onderpand (URL)')),
  toBackend('property.image_aspect_ratio', n('Foto aspect ratio')),
  toBackend('property.debtor_description', ml('Aanvrager')),
  toBackend('property.clubdeal_description', ml('Omschrijving clubdeal')),
  toBackend('property.claim_positions', n('Aantal participaties')),
  toBackend('property.is_clubdeal', b('Clubdeal')),
  toBackend('property.is_belgium', b('Belgisch onderpand')),
  toBackend('employee.account_manager', s('Naam accountmanager')),
  toBackend('employee.signature', s('Handtekening accountmanager')),
  toBackend('employee.signature_asset_id', n('Handtekening asset ID')),
  toBackend('employee.folkert_signature_url', s('Handtekening directeur')),
]

// ─── Loan / Construction Deposit / Factoring ─────────────────────────────────
const loanPlaceholders: BackendPlaceholder[] = [
  toBackend('loan.ltv', p('LTV (Loan-to-Value)')),
  toBackend('loan.interest_to_receive', p('Te ontvangen rente')),
  toBackend('loan.principal', m('Totale leensom')),
  toBackend('loan.principal_spelled_out', s('Totale leensom uitgeschreven')),
  toBackend('loan.interest_rate', p('Nominale rente / te betalen rente debiteur')),
  toBackend('loan.fixed_interest_months', n('Rentevastperiode (maanden)')),
  toBackend('loan.duration', n('Looptijd (maanden)')),
  toBackend('loan.leftover_debt', m('Restschuld na looptijd')),
  toBackend('loan.monthly_repayment', m('Maandelijkse aflossing')),
  toBackend('loan.monthly_interest', m('Maandelijkse rente')),
  toBackend('loan.first_payment_date', d('Eerste aflossingsdatum')),
  toBackend('loan.final_repayment_date', d('Uiterste terugbetalingsdatum')),
  toBackend('loan.first_interest_date', d('Eerste rentebetalingsdatum')),
  toBackend('loan.penalty_free_percentage', p('Boetevrij aflossen')),
  toBackend('loan.max_guarantee_amount', m('Maximale borgstelling')),
  toBackend('construction_deposit.active', b('Bouwdepot actief')),
  toBackend('construction_deposit.amount', m('Bouwdepot bedrag')),
  toBackend('construction_deposit.interest_rate', p('Bouwdepotrente (te betalen)')),
  toBackend('construction_deposit.receiver_interest_rate', p('Te ontvangen bouwdepotrente')),
  toBackend('construction_deposit.duration', n('Bouwdepot looptijd (maanden)')),
  toBackend('construction_deposit.type', s('Bouwdepot type')),
  toBackend('construction_deposit.is_sb', b('Bouwdepot is startbouwdepot')),
  toBackend('factoring.fee_fraction', s('Factorloon (breuk t.o.v. rente)')),
  toBackend('factoring.depot_fee_fraction', s('Factorloon bouwdepot')),
]

// ─── Borrower ─────────────────────────────────────────────────────────────────
const borrowerPlaceholders: BackendPlaceholder[] = [
  toBackend('borrower.name', s('Naam geldnemer')),
  toBackend('borrower.formal_name', s('Formele naam geldnemer')),
  toBackend('borrower.coc_number', s('KVK-nummer')),
  toBackend('borrower.address', s('Adres geldnemer')),
  toBackend('borrower.postal_code', s('Postcode geldnemer')),
  toBackend('borrower.city', s('Woonplaats geldnemer')),
  toBackend('borrower.country', s('Land geldnemer')),
  toBackend('borrower.email', s('E-mailadres geldnemer')),
  toBackend('borrower.date_of_birth', d('Geboortedatum')),
  toBackend('borrower.place_of_birth', s('Geboorteplaats')),
  toBackend('borrower.country_of_birth', s('Geboorteland')),
  toBackend('borrower.has_multiple', b('Meerdere geldnemers')),
  toBackend('borrower.has_guarantors', b('Heeft borgstellers')),
  toBackend('borrower.has_multiple_guarantors', b('Meerdere borgstellers')),
  toBackend('borrower.the_or_all', s('De/Elke')),
  toBackend('borrower.guarantors_title', s('Borgsteller(s)')),
  toBackend('borrower.all_names_joined', s('Alle geldnemersnamen samengevoegd')),
  toBackend('borrower.all', col('Alle geldnemers', {
    ...partyItems,
    coc_number: s('KVK-nummer'),
    coc_authority: s('KVK handelsregister'),
    representative: s('Vertegenwoordiger'),
  })),
  toBackend('borrower.privately_liable', col('Privé aansprakelijken', personItems)),
  toBackend('borrower.guarantors', col('Borgstellers', {
    ...personItems,
    greeting_name: s('Begroetingsnaam'),
    coc_number: s('KVK-nummer'),
    amount: m('Bedrag'),
    max_guarantee_amount: m('Maximale borgstelling'),
    number: n('Nummer'),
    has_partner: b('Heeft partner'),
    partner_name: s('Naam partner'),
    partner_greeting_name: s('Begroetingsnaam partner'),
    partner_marital_title: s('Burgerlijke staat partner'),
    guarantor_marital_title: s('Burgerlijke staat borgsteller'),
    partner_possessive_pronoun: s('Bezittelijk voornaamwoord partner'),
    partner_address: s('Adres partner'),
  })),
  toBackend('borrower.guarantors_with_partners', col('Borgstellers met partner', {
    ...personItems,
    greeting_name: s('Begroetingsnaam'),
    amount: m('Bedrag'),
    max_guarantee_amount: m('Maximale borgstelling'),
    number: n('Nummer'),
    has_partner: b('Heeft partner'),
    partner_name: s('Naam partner'),
    partner_greeting_name: s('Begroetingsnaam partner'),
    partner_marital_title: s('Burgerlijke staat partner'),
    guarantor_marital_title: s('Burgerlijke staat borgsteller'),
    partner_possessive_pronoun: s('Bezittelijk voornaamwoord partner'),
    partner_address: s('Adres partner'),
  })),
  toBackend('borrower.additional_signers', col('Extra ondertekenaars', {
    name: s('Naam'),
    ...addressItems,
  })),
]

// ─── Quote ────────────────────────────────────────────────────────────────────
const quotePlaceholders: BackendPlaceholder[] = [
  toBackend('quote.reference', s('Ons kenmerk (Ref.)')),
  toBackend('quote.date', d('Datum offerte')),
  toBackend('quote.valid_until', d('Offerte geldig tot')),
  toBackend('quote.subject', s('Onderwerp')),
  toBackend('quote.purpose', s('Doel van financiering')),
  toBackend('quote.value_components', s('Waardecomponenten')),
  toBackend('quote.additional_declarations', col('Extra verklaringen', {
    title: s('Titel'),
  })),
  toBackend('quote.source_of_income_checks', { label: 'Herkomst vermogen verklaringen', value_type: 'array' }),
  toBackend('quote.borrower_has_multiple_properties_for_rent', b('Geldnemer heeft meerdere verhuurde panden')),
  toBackend('quote.show_accelerated_repayment_text', b('Show accelerated repayment text')),
  toBackend('lijsten.borrower_emails', col('E-mailadressen geldnemers', {
    email: s('E-mailadres'),
  })),
]

// ─── Customer ─────────────────────────────────────────────────────────────────
const customerPlaceholders: BackendPlaceholder[] = [
  toBackend('customer.company', s('Bedrijfsnaam (klant)')),
  toBackend('customer.addressee', s('Geadresseerde (klant)')),
  toBackend('customer.address_complete', b('Adres compleet (klant)')),
  toBackend('customer.street', s('Straat (klant)')),
  toBackend('customer.full_house_number', s('Huisnummer (klant)')),
  toBackend('customer.postal_code', s('Postcode (klant)')),
  toBackend('customer.city', s('Plaats (klant)')),
  toBackend('customer.country_code', s('Landcode (klant)')),
  toBackend('customer.country_name', s('Land (klant)')),
  toBackend('customer.emails', col('E-mailadressen (klant)', {
    email: s('E-mailadres'),
  })),
  toBackend('customer.email_primary', s('Primair e-mailadres (klant)')),
]

// ─── Cede ─────────────────────────────────────────────────────────────────────
const cedePlaceholders: BackendPlaceholder[] = [
  toBackend('cede.active', b('Cedering actief')),
  toBackend('cede.original_loan', m('Oorspronkelijke lening')),
]

// ─── Investor / Interaction / Acceptance ──────────────────────────────────────
const investorPlaceholders: BackendPlaceholder[] = [
  toBackend('investor.has_multiple', b('Meerdere investeerders/geldgevers')),
  toBackend('investor.all', col('Alle investeerders/geldgevers', {
    ...partyItems,
    ...signatoryItems,
    number: n('Nummer'),
  })),
  toBackend('investor_names_joined', s('Alle investeerder namen (samengevoegd)')),
  toBackend('has_multiple_investors', b('Meerdere investeerders')),
  toBackend('interaction.investment_amount', m('Investeringsbedrag')),
  toBackend('interaction.brokerage_amount', m('Bemiddelingsvergoeding bedrag')),
  toBackend('interaction.brokerage_percentage', p('Bemiddelingspercentage')),
  toBackend('interaction.investor.name', s('Investeerder naam')),
  toBackend('interaction.investor.formal_name', s('Investeerder formele naam')),
  toBackend('interaction.investor.salutation', s('Aanhef')),
  toBackend('interaction.investor.addressee', s('Geadresseerde')),
  toBackend('interaction.investor.iban', s('IBAN investeerder')),
  toBackend('interaction.investor.banking_name', s('Tenaamstelling rekening')),
  toBackend('interaction.investor.email', s('E-mail investeerder')),
  toBackend('interaction.active_investor.is_funder', b('Actieve investeerder is geldgever')),
  toBackend('interaction.active_investor.name', s('Naam actieve investeerder')),
  toBackend('interaction.active_investor.formal_name', s('Formele naam investeerder')),
  toBackend('interaction.active_investor.company_type', s('Bedrijfsvorm')),
  toBackend('interaction.active_investor.signatory_name', s('Naam ondertekenaar')),
  toBackend('interaction.active_investor.signatory_role', s('Functie ondertekenaar')),
  toBackend('interaction.funder.name', s('Geldgever naam')),
  toBackend('interaction.funder.iban', s('IBAN geldgever')),
  toBackend('interaction.funder.banking_name', s('Tenaamstelling geldgever')),
  toBackend('interaction.funder.email', s('E-mail geldgever')),
  toBackend('interaction.funder_or_investor.name', s('Naam geldgever/investeerder')),
  toBackend('interaction.salutation_combined', s('Aanhef gecombineerd')),
  toBackend('interaction.emails_sent_to', s('E-mails verstuurd aan')),
  toBackend('interaction.has_co_investors', b('Heeft mede-investeerders')),
  toBackend('interaction.co_investors', col('Mede-investeerders', {
    investment_amount: m('Investeringsbedrag'),
    investment_percentage: p('Investeringspercentage'),
    brokerage_amount: m('Bemiddelingsvergoeding'),
    brokerage_percentage: p('Bemiddelingspercentage'),
    ...partyItems,
    funder_name: s('Geldgever naam'),
    iban: s('IBAN'),
    banking_name: s('Tenaamstelling rekening'),
    email: s('E-mailadres'),
    company_type: s('Bedrijfsvorm'),
    ...signatoryItems,
  })),
  toBackend('investors', col('Alle investeerders', {
    number: n('Nummer'),
    ...partyItems,
    company_type: s('Bedrijfsvorm'),
    ...signatoryItems,
  })),
  toBackend('acceptance.type', s('Acceptatietype')),
  toBackend('acceptance.compensation_fee_schedule', b('Compensatievergoeding actief')),
  toBackend('acceptance.days_between_fines', n('Dagen tussen boetes')),
  toBackend('acceptance.service_fees', m('Beheerkosten')),
  toBackend('acceptance.factoring_fraction', s('Factorloon breuk')),
]

// ─── Signers ──────────────────────────────────────────────────────────────────
const signerPlaceholders: BackendPlaceholder[] = [
  toBackend('signers.borrowers', col('Geldnemer ondertekenaars', {
    company: s('Bedrijf'),
    name: s('Naam'),
    private: b('Privé'),
  }, 2)),
  toBackend('signers.investors', col('Investeerder ondertekenaars', {
    company: s('Bedrijf'),
    name: s('Naam'),
  }, 2)),
  toBackend('signers.private', col('Privé ondertekenaars', {
    name: s('Naam'),
  }, 1)),
  toBackend('signers.guarantors', col('Borgsteller ondertekenaars', {
    company: s('Bedrijf'),
    name: s('Naam'),
  }, 2)),
]

// ─── Smart Placeholders ───────────────────────────────────────────────────────
const smartPlaceholders: BackendPlaceholder[] = [
  toBackend('smart.addressee', ml('Geadresseerde blok')),
  toBackend('smart.salutation', s('Aanhef')),
  toBackend('smart.borrowers_legal_block', ml('Juridisch blok geldnemers')),
  toBackend('smart.property_description', ml('Beschrijving onderpand')),
  toBackend('smart.property_address_registry', s('Adres met kadastergegevens')),
  toBackend('smart.securities_overview', ml('Overzicht zekerheden')),
  toBackend('smart.exit_fee_terms', ml('Boeterente voorwaarden')),
  toBackend('smart.additional_terms', ml('Aanvullende voorwaarden')),
  toBackend('smart.commission_description', ml('Bemiddelingsvergoeding omschrijving')),
  toBackend('smart.documents_to_receive', ml('Aan te leveren documenten')),
  toBackend('smart.lei_costs_section', ml('LEI kosten sectie')),
  toBackend('smart.co_investor_loan_breakdown', ml('Mede-investeerder uitsplitsing')),
  toBackend('smart.property_image', ml('Foto onderpand')),
  toBackend('smart.property_label_ribbon', ml('Label lint')),
  toBackend('smart.private_liability_persons', ml('Privé aansprakelijken blok')),
]

// ─── Group labels (from PropertyContextBuilder::getGroupLabels()) ─────────────
const groupLabels: Record<string, string> = {
  date: 'Datum',
  template: 'Template',
  property: 'Object',
  employee: 'Medewerker',
  cede: 'Cedering',
  loan: 'Lening',
  construction_deposit: 'Bouwdepot',
  factoring: 'Factoring',
  quote: 'Offerte',
  lijsten: 'Lijsten',
  borrower: 'Geldnemer',
  customer: 'Klant',
  collateral: 'Onderpand',
  securities: 'Zekerheden',
  costs: 'Kosten',
  passing: 'Passeren',
  investor: 'Investeerder',
  interaction: 'Interactie',
  acceptance: 'Acceptatie',
  signers: 'Ondertekenaars',
  smart: 'Smart',
  has_multiple_investors: 'Overig',
  investor_names_joined: 'Investeerder',
  investors: 'Investeerder',
}

const allPlaceholders: BackendPlaceholder[] = [
  ...commonPlaceholders,
  ...propertyPlaceholders,
  ...loanPlaceholders,
  ...cedePlaceholders,
  ...borrowerPlaceholders,
  ...quotePlaceholders,
  ...customerPlaceholders,
  ...investorPlaceholders,
  ...signerPlaceholders,
  ...smartPlaceholders,
]

export function getPlaceholderRegistry(_documentType?: string): BackendPlaceholderResponse {
  return {
    placeholders: allPlaceholders,
    groupLabels,
  }
}
