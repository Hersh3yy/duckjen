import type { RenderContext } from '../../shared/types/prosemirror'

/**
 * Dummy context data for previewing templates without a real property.
 * Covers all token paths found across the JSON template files.
 */
export function createDummyContext(): RenderContext {
  return {
    property: {
      address: 'Keizersgracht 123',
      postal_code: '1015 CJ',
      city: 'Amsterdam',
      country: 'Nederland',
      market_value: 750000,
      type: 'Kantoorpand',
      status: 'Actief',
      locale: 'nl',
    },

    customer: {
      name: 'Vastgoed Holding B.V.',
      address: 'Herengracht 456',
      postal_code: '1017 CA',
      city: 'Amsterdam',
      email: 'info@vastgoedholding.nl',
      phone: '+31 20 123 4567',
    },

    borrower: {
      has_multiple: true,
      has_guarantors: true,
    },

    borrowers: [
      {
        name: 'Vastgoed Holding B.V.',
        formal_name: 'Vastgoed Holding B.V.',
        is_company: true,
        company_type_document: 'besloten vennootschap met beperkte aansprakelijkheid',
        address: 'Herengracht 456',
        postal_code: '1017 CA',
        city: 'Amsterdam',
        identification_number: 'KVK 12345678',
        company_authority: 'vertegenwoordigd door haar bestuurder',
      },
      {
        name: 'J. de Vries',
        formal_name: 'de heer J. de Vries',
        is_company: false,
        name_initials: 'J.',
        date_of_birth: '15-03-1980',
        place_of_birth: 'Rotterdam',
        address: 'Prinsengracht 789',
        postal_code: '1017 KT',
        city: 'Amsterdam',
      },
    ],

    guarantors: [
      {
        name: 'P. Janssen',
        date_of_birth: '22-06-1975',
        place_of_birth: 'Den Haag',
        address: 'Damrak 100',
        postal_code: '1012 LP',
        city: 'Amsterdam',
      },
    ],

    investor: {
      all: [
        {
          name: 'Mogelijk Vastgoedfinancieringen B.V.',
          is_company: true,
          company_type_document: 'besloten vennootschap met beperkte aansprakelijkheid',
          address: 'Apollolaan 15',
          postal_code: '1077 AB',
          city: 'Amsterdam',
          identification_number: 'KVK 87654321',
          company_authority: 'vertegenwoordigd door haar bestuurder',
          postal_code_city: '1077 AB Amsterdam',
        },
        {
          name: 'MV Capital Partners B.V.',
          is_company: true,
          company_type_document: 'besloten vennootschap met beperkte aansprakelijkheid',
          address: 'Strawinskylaan 42',
          postal_code: '1077 ZX',
          city: 'Amsterdam',
          identification_number: 'KVK 11223344',
          company_authority: 'vertegenwoordigd door haar bestuurder',
          postal_code_city: '1077 ZX Amsterdam',
        },
      ],
      has_multiple: true,
    },

    loan: {
      principal: 500000,
      principal_spelled_out: 'vijfhonderdduizend euro',
      interest_rate: 7.5,
      duration: 36,
      monthly_repayment: 3750,
      fixed_interest_months: 12,
      leftover_debt: 500000,
      start_date: '2026-04-01',
      end_date: '2029-04-01',
    },

    quote: {
      reference: 'OFF-2026-001234',
      date: '2026-04-10',
      purpose: 'Herfinanciering bestaand vastgoed',
      validity_days: 14,
      co_investors: [],
    },

    collateral: {
      full_address: 'Keizersgracht 123, 1015 CJ Amsterdam',
      land_registry: 'Gemeente Amsterdam, Sectie A, nummer 1234',
    },

    costs: {
      administration_fee: 2500,
      administration_fee_percentage: 0.5,
      late_payment_penalty: 2,
      iban: 'NL91ABNA0417164300',
      iban_holder: 'Mogelijk Vastgoedfinancieringen B.V.',
    },

    passing: {
      preferred_date: '2026-05-01',
    },

    lijsten: {
      borrower_emails: [
        { veld: 'info@vastgoedholding.nl' },
        { veld: 'j.devries@gmail.com' },
      ],
    },

    signers: {
      borrowers: [
        { name: 'Vastgoed Holding B.V.', company: 'Vastgoed Holding B.V.' },
        { name: 'J. de Vries', private: true },
      ],
      investors: [
        { name: 'Mogelijk Vastgoedfinancieringen B.V.', company: 'Mogelijk Vastgoedfinancieringen B.V.' },
      ],
    },

    smart: {
      addressee: '<div><strong>Vastgoed Holding B.V.</strong><br>T.a.v. de heer J. de Vries<br>Herengracht 456<br>1017 CA Amsterdam</div>',
      salutation: 'Geachte heer De Vries,',
      borrowers_legal_block: '<div><strong>Vastgoed Holding B.V.</strong>, een besloten vennootschap, KVK 12345678, gevestigd te Amsterdam<br><strong>de heer J. de Vries</strong>, geboren op 15 maart 1980 te Rotterdam, wonende te Amsterdam</div>',
      property_description: 'Het kantoorpand gelegen aan de Keizersgracht 123 te Amsterdam.',
      securities_overview: '<table class="block-table"><tr><td>1e Hypotheekrecht</td><td>€ 500.000,00</td><td>Keizersgracht 123, Amsterdam</td></tr></table>',
      exit_fee_terms: 'Bij vervroegde aflossing is een boeterente verschuldigd van 3 maanden rente over het afgeloste bedrag.',
      additional_terms: 'Geen aanvullende voorwaarden van toepassing.',
      commission_description: 'De bemiddelingsvergoeding bedraagt 1,00% van de hoofdsom.',
      documents_to_receive: '<ul><li>Kopie identiteitsbewijs</li><li>Recent uittreksel KvK</li><li>Jaarrekening laatste 2 jaar</li><li>Taxatierapport</li></ul>',
      lei_costs_section: '',
      co_investor_loan_breakdown: '',
      property_address_registry: 'Keizersgracht 123, 1015 CJ Amsterdam – Kadaster: Gemeente Amsterdam, Sectie A, nr. 1234',
    },

    template: {
      is_final: false,
      generated_by_advisor: false,
      locale: 'nl',
      version: 1,
    },

    date: {
      today: '2026-04-10',
    },
  }
}
