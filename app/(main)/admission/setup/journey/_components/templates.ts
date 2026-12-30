import type {
  JourneyField,
  JourneyDefinition,
  JourneySource,
  JourneyStep,
} from "@/lib/types";
import {
  createField,
  createLinkedField,
  createSection,
  createStep,
  getFields,
} from "./definition";

type School = { name: string; campuses: string[]; grades: string[] };

type Template = {
  id: string;
  name: string;
  hint: string;
  build: (school: School) => JourneyStep[];
};

const isOn = (field: string): JourneyField["when"] => ({
  field,
  op: "on",
  value: "",
});

const NATIONALITIES = [
  "Indian",
  "Overseas Citizen of India",
  "American",
  "Australian",
  "Bangladeshi",
  "British",
  "Canadian",
  "Chinese",
  "French",
  "German",
  "Japanese",
  "Nepalese",
  "Singaporean",
  "Sri Lankan",
  "Emirati",
  "Other",
];
const LANGUAGES = [
  "English",
  "Hindi",
  "Punjabi",
  "Bengali",
  "Tamil",
  "Telugu",
  "Marathi",
  "Gujarati",
  "Malayalam",
  "Kannada",
  "Urdu",
  "Other",
];

function createStandardSteps({
  name: school,
  campuses,
  grades,
}: School): JourneyStep[] {
  const createFeeFields = (source: JourneySource) => [
    createLinkedField(source),
    createField("txn_ref", "Transaction reference", "text", {
      required: true,
      placeholder: "e.g. 4123 8899 0021",
    }),
    createField("paid_on", "Paid on", "date", { required: true }),
    createField("receipt", "Payment receipt", "file", { required: true }),
  ];
  return [
    createStep({
      id: "form",
      stage: "visit",
      title: "Application form",
      lock: true,
      owner: "family",
      desc: "Add your child's details. Applying for more than one child? Add each of them",
      action: "Finish your application form",
      cta: "Submit application",
      details: [
        "Your child's details, your family's details, home address and emergency contacts.",
        "Documents as photographs or PDF files, up to 10 MB each.",
        "Saved as you go, so you can stop and come back any time.",
      ],
      ready: [
        "A recent photograph of your child",
        "Birth certificate",
        "Date of birth proof: passport or Aadhaar",
        "Photographs of the parents",
        "Address proof",
        "Your child's last report card, if they are at school now",
        "Details of each parent and of two emergency contacts",
      ],
      sections: [
        createSection("Child", [
          createLinkedField("campus"),
          createField(
            "first_name",
            "First name, as on the birth certificate",
            "text",
            { required: true },
          ),
          createField(
            "last_name",
            "Last name, as on the birth certificate",
            "text",
          ),
          createField("preferred_name", "Preferred name", "text"),
          createField("date_of_birth", "Date of birth", "date", {
            required: true,
          }),
          createField("gender", "Gender", "seg", {
            required: true,
            options: ["Girl", "Boy", "Prefer not to say"],
          }),
          createField("nationality", "Nationality", "select", {
            required: true,
            options: NATIONALITIES,
          }),
          createField("mother_tongue", "Mother tongue", "select", {
            required: true,
            options: LANGUAGES,
          }),
          createField("home_languages", "Languages spoken at home", "tags", {
            required: true,
            help: "Add each language one at a time",
          }),
          createLinkedField("grade"),
          createLinkedField("academic_year"),
          createField("child_photo", "Recent photograph of the child", "file", {
            required: true,
            help: "Used on the visit pass and the Atlas ID",
          }),
        ]),
        createSection(
          "Parents and guardians",
          [
            createField("relationship", "Relationship to the child", "select", {
              required: true,
              options: ["Mother", "Father", "Guardian"],
            }),
            createField("name", "Full name", "text", { required: true }),
            createField("photo", "Photo", "file", {
              accept: "JPG or PNG",
              help: "Optional. A clear, recent photo of their face.",
            }),
            createField("mobile", "Mobile", "tel", { required: true }),
            createField("email", "Email", "email", { required: true }),
            createField("occupation", "Occupation", "text"),
            createField("organisation", "Organisation", "text"),
            createField("qualification", "Highest qualification", "select", {
              options: ["Graduate", "Postgraduate", "Doctorate", "Other"],
            }),
            createField("is_alumnus", `Studied at ${school}`, "toggle"),
            createField(
              "is_primary",
              "Primary contact for admissions",
              "toggle",
              { help: "Messages and calls go to this person first" },
            ),
          ],
          {
            one: "Parent or guardian",
            add: "Add another parent or guardian",
            min: 1,
          },
        ),
        createSection("Home address", [
          createField("address_line1", "Address line 1", "text", {
            required: true,
          }),
          createField("address_line2", "Address line 2", "text"),
          createField("locality", "Locality", "text", { required: true }),
          createField("city", "City", "text", { required: true }),
          createField("pin_code", "PIN code", "text", { required: true }),
          createField("state", "State", "select", {
            required: true,
            options: [
              "Delhi",
              "Haryana",
              "Uttar Pradesh",
              "Maharashtra",
              "Goa",
              "Other",
            ],
          }),
          createField(
            "wants_transport",
            "Interested in school transport",
            "toggle",
          ),
        ]),
        createSection("Previous schooling", [
          createField(
            "is_attending_school",
            "Currently attending a school or pre-school",
            "toggle",
          ),
          createField("current_school", "School name", "text", {
            required: true,
            when: isOn("is_attending_school"),
          }),
          createField("school_curriculum", "Curriculum", "select", {
            required: true,
            options: [
              "Cambridge",
              "International Baccalaureate (IB)",
              "CBSE",
              "ICSE",
              "Montessori",
              "Other",
            ],
            when: isOn("is_attending_school"),
          }),
          createField("school_class", "Current year or class", "text", {
            required: true,
            when: isOn("is_attending_school"),
          }),
          createField("school_city", "City", "text", {
            when: isOn("is_attending_school"),
          }),
          createField("attending_since", "Attending since", "select", {
            options: ["2026", "2025", "2024", "2023", "Earlier"],
            when: isOn("is_attending_school"),
          }),
          createField("change_reason", "Reason for the change", "select", {
            options: [
              "Relocation",
              "Curriculum",
              "Distance",
              "Fresh start",
              "Other",
            ],
            when: isOn("is_attending_school"),
          }),
          createField("report_card", "Most recent report card", "file", {
            when: isOn("is_attending_school"),
          }),
        ]),
        createSection("Siblings", [
          createField(
            "sibling_at_school",
            `A sibling studies at ${school}`,
            "toggle",
          ),
          createField("sibling_name", "Sibling's name", "text", {
            required: true,
            when: isOn("sibling_at_school"),
          }),
          createField(
            "sibling_grade",
            "Grade",
            grades.length ? "select" : "text",
            {
              required: true,
              options: grades,
              when: isOn("sibling_at_school"),
            },
          ),
          createField(
            "sibling_campus",
            "Campus",
            campuses.length ? "select" : "text",
            { options: campuses, when: isOn("sibling_at_school") },
          ),
        ]),
        createSection("Health and support", [
          createField("blood_group", "Blood group", "select", {
            options: [
              "A+",
              "A−",
              "B+",
              "B−",
              "O+",
              "O−",
              "AB+",
              "AB−",
              "Not known",
            ],
          }),
          createField("allergies", "Allergies", "chips", {
            options: [
              "None",
              "Peanuts",
              "Tree nuts",
              "Dairy",
              "Eggs",
              "Gluten",
              "Dust",
              "Pollen",
              "Other",
            ],
          }),
          createField(
            "medical_conditions",
            "Medical conditions we should know about",
            "textarea",
            { help: "Shared with the school nurse only" },
          ),
          createField("takes_medication", "Takes regular medication", "toggle"),
          createField(
            "medication_details",
            "Medication and timing",
            "textarea",
            { when: isOn("takes_medication") },
          ),
          createField(
            "needs_learning_support",
            "Learning support needs",
            "toggle",
          ),
          createField("learning_support_details", "Tell us more", "textarea", {
            when: isOn("needs_learning_support"),
          }),
          createField("hearing_sight_needs", "Hearing or sight needs", "seg", {
            options: ["None", "Hearing aid", "Glasses", "Both"],
            help: "We use this to suggest the right kind of campus visit",
          }),
          createField(
            "paediatrician",
            "Paediatrician's name and number",
            "text",
          ),
        ]),
        createSection(
          "Emergency contacts",
          [
            createField("name", "Name", "text", { required: true }),
            createField("relationship", "Relationship", "text", {
              required: true,
            }),
            createField("mobile", "Mobile", "tel", { required: true }),
          ],
          { one: "Contact", add: "Add another contact", min: 2 },
        ),
        createSection("About your child", [
          createField("interests", "Interests", "chips", {
            options: [
              "Reading",
              "Football",
              "Music",
              "Art",
              "Dance",
              "Swimming",
              "Chess",
              "Coding",
              "Theatre",
              "Nature",
            ],
          }),
          createField(
            "heard_from",
            `How did you hear about ${school}?`,
            "select",
            {
              required: true,
              options: [
                "Website",
                "Referral",
                "Event",
                "Social media",
                "Walk-in",
                "Partner platform",
                "Other",
              ],
            },
          ),
          createField(
            "school_priorities",
            "What matters most to you in a school?",
            "textarea",
          ),
          createField(
            "notes_for_counsellor",
            "Anything else you would like us to know",
            "textarea",
            { help: "Optional, and read by your counsellor only" },
          ),
        ]),
        createSection("Questions for parents", [
          createField(
            "reason_to_join",
            `Why would you like your child to join ${school}?`,
            "textarea",
            { required: true },
          ),
          createField(
            "family_note",
            "If offered admission, what would you like the school to know about you?",
            "textarea",
            { required: true },
          ),
          createField(
            "parent_works_in_school",
            "Either parent owns or works in a school",
            "toggle",
          ),
          createField(
            "parent_school_details",
            "Name, role and address of the school",
            "textarea",
            { required: true, when: isOn("parent_works_in_school") },
          ),
          createField(
            "father_work",
            "Father: the nature of your work and key responsibilities at your organisation",
            "textarea",
            { required: true },
          ),
          createField(
            "mother_work",
            "Mother: the nature of your work and key responsibilities at your organisation",
            "textarea",
            { required: true },
          ),
          createField(
            "consent_programs",
            "We will support and consent to the school's programmes, internal and external",
            "toggle",
            {
              required: true,
              help: "Such as camps, MUNs, college bridge programme visits and others the school feels will enrich your child's education",
            },
          ),
          createField(
            "confirm_workshops",
            "We will attend the parent and school workshops",
            "toggle",
            { help: "The school expects at least 80% attendance" },
          ),
          createField(
            "standardized_test",
            "Has your child completed a standardised test? (for example SAT, Subject Aptitude Test)",
            "seg",
            { required: true, options: ["Yes", "No"] },
          ),
          createField(
            "disciplinary_action",
            "Has any disciplinary action been taken on your child at a previous school?",
            "seg",
            { required: true, options: ["Yes", "No"] },
          ),
        ]),
        createSection("Documents", [
          createField("birth_certificate", "Birth certificate", "file", {
            required: true,
          }),
          createField("dob_proof", "Date of birth proof", "file", {
            required: true,
            help: "Passport or Aadhaar page with the date of birth",
          }),
          createField("parent_photos", "Parent photographs", "file", {
            required: true,
            help: "Used by the gate for verification on visit day",
          }),
          createField("address_proof", "Address proof", "file", {
            required: true,
          }),
          createField("prev_report_card", "Previous report card", "file"),
          createField("transfer_certificate", "Transfer certificate", "file", {
            help: "Needed only before joining, not now",
          }),
        ]),
        createSection("Declarations", [
          createField(
            "declared_true",
            "The information given is true and complete",
            "toggle",
            { required: true },
          ),
          createField(
            "consent_data",
            `${school} may hold and process this information for admissions`,
            "toggle",
            {
              required: true,
              help: "Kept per the school policy; you can ask what we hold at any time",
            },
          ),
          createField(
            "consent_photo",
            "Photographs may be used inside the school for identification",
            "toggle",
            { required: true },
          ),
          createField(
            "signature_name",
            "Type your full name as a signature",
            "text",
            { required: true },
          ),
        ]),
      ],
    }),
    createStep({
      id: "regfee",
      stage: "visit",
      title: "Application fee",
      owner: "family",
      requires: ["form"],
      desc: "Pay the application fee set by your admission counsellor",
      action: "Pay the application fee",
      cta: "Send receipt",
      details: [
        "Pay by UPI or bank transfer and upload the receipt.",
        "This step completes once admissions approves the receipt.",
      ],
      ready: ["UPI, a debit or credit card, or net banking"],
      sections: [createSection("Payment", createFeeFields("registration_fee"))],
    }),
    createStep({
      id: "slot",
      stage: "visit",
      title: "Slot booking",
      owner: "family",
      requires: ["form"],
      desc: "Pick a visit slot with an admission counsellor and get your gate pass",
      action: "Book your campus visit",
      cta: "Book visit",
      details: [
        "Pick a visit slot on your campus.",
        "Your gate pass is issued as soon as you book.",
      ],
      ready: ["A few dates that suit your family"],
      sections: [
        createSection("Campus visit", [
          createLinkedField("visit_slot"),
          createField("visitors", "Who is coming?", "chips", {
            options: ["Mother", "Father", "Guardian", "Child"],
          }),
          createField(
            "visit_note",
            "Anything the counsellor should know before the visit",
            "textarea",
          ),
        ]),
      ],
    }),
    createStep({
      id: "visit",
      stage: "visit",
      title: "Visit day",
      owner: "family",
      requires: ["slot"],
      desc: "Show your gate pass at the gate on the day",
      action: "Get ready for visit day",
      cta: "Download gate pass",
      details: [
        "Show your gate pass at the gate.",
        "The admissions team checks you in and meets you on campus.",
      ],
      ready: ["Your gate pass, on your phone or printed"],
      sections: [
        createSection("On the day", [
          createField("pass_note", "Show this pass at the gate", "note", {
            help: "Arrive 10 minutes early and bring a photo ID for each visiting adult.",
          }),
          createField("attended", "Gate check-in", "toggle", {
            help: "Marked by the gate guard when you arrive",
          }),
        ]),
      ],
    }),
    createStep({
      id: "test",
      stage: "visit",
      title: "Aptitude test",
      owner: "admissions",
      enabled: false,
      skippable: true,
      requires: ["form"],
      desc: "Your counsellor sets a time for your child's test, at the school or on a video call",
      action: "Your child's aptitude test",
      cta: "Save test details",
      details: [
        "Your admission counsellor picks the date and time.",
        "The counsellor gives the test, then the application moves to review.",
      ],
      ready: ["For an online test, a laptop or tablet with a camera"],
      sections: [
        createSection("Test schedule", [
          createField("test_mode", "Where the test happens", "seg", {
            required: true,
            options: ["At the school", "On a video call"],
          }),
          createField("test_date", "Date", "date", { required: true }),
          createField("test_link", "Video call link", "text", {
            when: { field: "test_mode", op: "is", value: "On a video call" },
          }),
          createField("test_covers", "What it covers", "chips", {
            options: ["English", "Mathematics", "Reasoning"],
          }),
        ]),
      ],
    }),
    createStep({
      id: "review",
      stage: "offer",
      title: "Under review",
      owner: "admissions",
      lock: true,
      requires: ["form"],
      desc: "The admissions team reviews the visit and the test, and shares the outcome",
      action: "Your application is under review",
      cta: "Save decision",
      details: ["Nothing is needed from the family at this step."],
      ready: ["Nothing. We will let you know here."],
      sections: [
        createSection("Panel decision", [
          createField("decision", "Decision", "seg", {
            required: true,
            options: ["Offer", "Waitlist", "Not offered"],
            width: "full",
          }),
          createField("panel_notes", "Panel notes", "textarea", {
            help: "Seen by the admissions team only",
          }),
          createField("decline_note", "Message to the family", "textarea", {
            when: { field: "decision", op: "is", value: "Not offered" },
          }),
        ]),
      ],
    }),
    createStep({
      id: "offer",
      stage: "offer",
      title: "Parent accepted offer",
      owner: "family",
      requires: ["review"],
      desc: "Accept within 7 days, with one 7-day extension if you need it",
      action: "You have an offer",
      cta: "Accept offer",
      details: [
        "Read your offer and its fees.",
        "Accept within 7 days, or ask once for 7 more days.",
      ],
      ready: ["Time to read the offer and its fees"],
      sections: [
        createSection("Your offer", [
          createField(
            "offer_letter",
            "We are delighted to offer your child a place",
            "note",
            {
              help: "Please accept within 7 days. Your counsellor can answer any questions.",
            },
          ),
          createField(
            "read_offer",
            "I have read the offer and its fees",
            "toggle",
            { required: true, width: "full" },
          ),
          createField(
            "agree_terms",
            "I agree to the terms and conditions",
            "toggle",
            { required: true, width: "full" },
          ),
        ]),
      ],
    }),
    createStep({
      id: "admfee",
      stage: "offer",
      title: "Admission fee",
      owner: "family",
      requires: ["offer"],
      desc: "Pay the admission fee and download your invoice",
      action: "Pay the admission fee",
      cta: "Send receipt",
      details: [
        "Pay by UPI or bank transfer and upload the receipt.",
        "Your place is confirmed once the payment clears.",
      ],
      ready: ["UPI, a debit or credit card, or net banking"],
      sections: [createSection("Payment", createFeeFields("admission_fee"))],
    }),
  ];
}

const getStep = (steps: JourneyStep[], id: string) =>
  steps.find((step) => step.id === id)!;

function removeSections(step: JourneyStep, titles: string[]) {
  step.sections = step.sections.filter(({ title }) => !titles.includes(title));
}

function insertAfter<T>(items: T[], item: T, isPrevious: (item: T) => boolean) {
  items.splice(items.findIndex(isPrevious) + 1, 0, item);
}

const standard: Template = {
  id: "standard",
  name: "Standard admission",
  hint: "Application form, application fee, campus visit, review, offer and admission fee. Fits most K–12 schools.",
  build: createStandardSteps,
};

const earlyYears: Template = {
  id: "early-years",
  name: "Early years and nursery",
  hint: "For toddlers and pre-school: care routines and authorised pick-up instead of previous school and entrance questions.",
  build: (school) => {
    const steps = createStandardSteps(school);
    const form = getStep(steps, "form");
    removeSections(form, ["Previous schooling", "Questions for parents"]);
    insertAfter(
      form.sections,
      createSection("Care and routines", [
        createField("toilet_trained", "Toilet trained", "seg", {
          required: true,
          options: ["Yes", "Mostly", "Not yet"],
        }),
        createField("naps", "Naps during the day", "toggle"),
        createField("nap_times", "Usual nap times", "text", {
          placeholder: "e.g. 1 pm to 2:30 pm",
          when: isOn("naps"),
        }),
        createField("diet", "Food at home", "seg", {
          required: true,
          options: ["Vegetarian", "Eggetarian", "Non-vegetarian", "Jain"],
        }),
        createField(
          "comfort_item",
          "Comfort toy or routine that helps them settle",
          "text",
        ),
        createField(
          "first_time_away",
          "First time in a group setting away from family",
          "toggle",
        ),
        createField(
          "routine_notes",
          "Anything else about their day we should know",
          "textarea",
        ),
      ]),
      ({ title }) => title === "Health and support",
    );
    insertAfter(
      form.sections,
      createSection(
        "Authorised pick-up",
        [
          createField("pickup_name", "Name", "text", { required: true }),
          createField(
            "pickup_relationship",
            "Relationship to the child",
            "text",
            { required: true },
          ),
          createField("pickup_mobile", "Mobile", "tel", { required: true }),
          createField("pickup_photo", "Photo", "file", {
            required: true,
            accept: "JPG or PNG",
            help: "The gate checks this before handing over your child",
          }),
        ],
        { one: "Person", add: "Add another person", min: 1 },
      ),
      ({ title }) => title === "Emergency contacts",
    );
    const slot = getStep(steps, "slot");
    slot.title = "Play visit booking";
    slot.action = "Book a play visit";
    slot.desc =
      "Pick a time to visit with your child and see a classroom in action";
    return steps;
  },
};

const entranceTest: Template = {
  id: "entrance",
  name: "Entrance test and interview",
  hint: "For selective schools: every child sits a test and the family meets an interview panel before review.",
  build: (school) => {
    const steps = createStandardSteps(school);
    const test = getStep(steps, "test");
    Object.assign(test, {
      enabled: true,
      skippable: false,
      title: "Entrance test",
      requires: ["form", "regfee"],
    });
    insertAfter(
      steps,
      createStep({
        id: "interview",
        stage: "visit",
        title: "Family interview",
        owner: "admissions",
        requires: ["test"],
        desc: "Meet the admissions panel with your child",
        action: "Your family interview",
        cta: "Save interview",
        details: [
          "The panel meets the parents and the child together.",
          "It takes about 30 minutes, at the school or on a video call.",
        ],
        ready: [
          "Your child's latest report card",
          "Questions you would like to ask the school",
        ],
        sections: [
          createSection("Interview", [
            createField("interview_mode", "Where it happens", "seg", {
              required: true,
              options: ["At the school", "On a video call"],
            }),
            createField("interview_date", "Date", "date", { required: true }),
            createField("interview_link", "Video call link", "text", {
              when: {
                field: "interview_mode",
                op: "is",
                value: "On a video call",
              },
            }),
            createField("interview_rating", "Panel rating", "seg", {
              help: "Seen by the admissions team only",
              options: ["Strong", "Good", "Needs a second look"],
            }),
            createField("interview_notes", "Panel notes", "textarea", {
              help: "Seen by the admissions team only",
            }),
          ]),
        ],
      }),
      ({ id }) => id === "test",
    );
    getStep(steps, "review").requires = ["form", "interview"];
    return steps;
  },
};

const quick: Template = {
  id: "quick",
  name: "Quick application",
  hint: "A one-page form and straight to review, with no application fee or campus visit. For schools with open places.",
  build: (school) => {
    const steps = createStandardSteps(school).filter(
      ({ id }) => !["regfee", "slot", "visit", "test"].includes(id),
    );
    getStep(steps, "form").sections = [
      createSection("Child", [
        createLinkedField("campus"),
        createField("first_name", "First name", "text", { required: true }),
        createField("last_name", "Last name", "text"),
        createField("date_of_birth", "Date of birth", "date", {
          required: true,
        }),
        createField("gender", "Gender", "seg", {
          required: true,
          options: ["Girl", "Boy", "Prefer not to say"],
        }),
        createLinkedField("grade"),
        createLinkedField("academic_year"),
      ]),
      createSection("Parent or guardian", [
        createField("relationship", "Relationship to the child", "select", {
          required: true,
          options: ["Mother", "Father", "Guardian"],
        }),
        createField("name", "Full name", "text", { required: true }),
        createField("mobile", "Mobile", "tel", { required: true }),
        createField("email", "Email", "email", { required: true }),
      ]),
      createSection("Home address", [
        createField("address_line1", "Address", "text", {
          required: true,
          width: "full",
        }),
        createField("city", "City", "text", { required: true }),
        createField("pin_code", "PIN code", "text", { required: true }),
      ]),
      createSection("Declarations", [
        createField(
          "declared_true",
          "The information given is true and complete",
          "toggle",
          { required: true },
        ),
        createField(
          "consent_data",
          `${school.name} may hold and process this information for admissions`,
          "toggle",
          { required: true },
        ),
      ]),
    ];
    return steps;
  },
};

const transfer: Template = {
  id: "transfer",
  name: "Mid-year transfer",
  hint: "For children moving schools during the year: previous school details, transfer certificate and a placement check.",
  build: (school) => {
    const steps = createStandardSteps(school);
    const form = getStep(steps, "form");
    const previous = form.sections.find(
      ({ title }) => title === "Previous schooling",
    )!;
    previous.title = "Current school";
    previous.fields = previous.fields
      .filter(({ key }) => key !== "is_attending_school")
      .map((field) => ({ ...field, when: null }));
    previous.fields.push(
      createField("leaving_date", "Last day at the current school", "date", {
        required: true,
      }),
      createField("tc_status", "Transfer certificate", "seg", {
        required: true,
        options: ["Have it", "Applied for it", "Not yet"],
      }),
      createField("last_two_reports", "Last two report cards", "file", {
        required: true,
      }),
    );
    getFields(form).find(({ key }) => key === "transfer_certificate")!.help =
      "Upload it once the current school issues it";
    removeSections(form, ["Questions for parents"]);
    const test = getStep(steps, "test");
    Object.assign(test, {
      enabled: true,
      skippable: true,
      title: "Placement assessment",
      desc: "A short check in English and Maths so your child joins the right class",
      action: "Your child's placement assessment",
    });
    return steps;
  },
};

export const TEMPLATES: Template[] = [
  standard,
  earlyYears,
  entranceTest,
  quick,
  transfer,
];

// Steps some schools add to the main ones. Files are only in family steps: the
// admissions team can't upload into its own.
function createExtraSteps(): JourneyStep[] {
  return [
    createStep({
      id: "trial",
      stage: "visit",
      title: "Trial day",
      owner: "admissions",
      skippable: true,
      requires: ["form"],
      desc: "Your child spends some time in a class before the school decides",
      action: "Your child's trial day",
      cta: "Save trial day",
      details: [
        "Your admission counsellor picks the day and the class.",
        "Your child joins the class with a teacher who looks after them.",
      ],
      ready: ["A water bottle and a snack for your child"],
      sections: [
        createSection("Trial day", [
          createField("trial_date", "Date", "date", { required: true }),
          createField("trial_time", "Time", "text", {
            required: true,
            placeholder: "e.g. 9 am to 11 am",
          }),
          createField("trial_class", "Class", "text"),
          createField("trial_notes", "Teacher's notes", "textarea", {
            help: "Seen by the admissions team only",
          }),
        ]),
      ],
    }),
    createStep({
      id: "documents",
      stage: "offer",
      title: "Original documents check",
      owner: "admissions",
      requires: ["admfee"],
      desc: "Bring the original documents so the school can check them against your copies",
      action: "Bring your original documents",
      cta: "Save document check",
      details: [
        "Bring the originals to the admissions office.",
        "The school checks them and gives them back the same day.",
      ],
      ready: [
        "Original birth certificate",
        "Original address proof",
        "Photo ID of the parents",
        "Original report card, if your child was at school",
      ],
      sections: [
        createSection("Originals", [
          createField("originals_seen", "Originals seen", "chips", {
            required: true,
            options: [
              "Birth certificate",
              "Date of birth proof",
              "Address proof",
              "Parents' photo ID",
              "Report card",
              "Transfer certificate",
            ],
          }),
          createField("originals_checked_on", "Checked on", "date", {
            required: true,
          }),
          createField("originals_pending", "Still to bring", "textarea", {
            help: "The family sees this",
          }),
        ]),
      ],
    }),
    createStep({
      id: "transfer",
      stage: "offer",
      title: "Transfer certificate",
      owner: "family",
      skippable: true,
      requires: ["admfee"],
      desc: "Upload the transfer certificate from your child's last school",
      action: "Upload the transfer certificate",
      cta: "Send certificate",
      details: [
        "Ask the last school for it once your place is confirmed.",
        "Not needed if this is your child's first school. Your counsellor can skip this step for you.",
      ],
      ready: ["The transfer certificate, as a photo or PDF"],
      sections: [
        createSection("Transfer certificate", [
          createField("tc_school", "School that issued it", "text", {
            required: true,
          }),
          createField("tc_number", "Certificate number", "text"),
          createField("tc_date", "Date of issue", "date", { required: true }),
          createField("tc_file", "Transfer certificate", "file", {
            required: true,
          }),
        ]),
      ],
    }),
    createStep({
      id: "medical",
      stage: "offer",
      title: "Medical and vaccination record",
      owner: "family",
      requires: ["admfee"],
      desc: "Share your child's vaccination record and what to do in an emergency",
      action: "Share your child's medical record",
      cta: "Send medical record",
      details: [
        "Upload the vaccination record.",
        "Tell the school what it may do if your child is unwell.",
      ],
      ready: [
        "Your child's vaccination record",
        "Fitness certificate from a doctor, if you have one",
      ],
      sections: [
        createSection("Medical record", [
          createField("vaccination_record", "Vaccination record", "file", {
            required: true,
          }),
          createField(
            "fitness_certificate",
            "Fitness certificate from a doctor",
            "file",
          ),
          createField(
            "consent_first_aid",
            "The school may give first aid to my child",
            "toggle",
            { required: true, width: "full" },
          ),
          createField(
            "consent_hospital",
            "The school may take my child to a hospital in an emergency",
            "toggle",
            { required: true, width: "full" },
          ),
        ]),
      ],
    }),
    createStep({
      id: "pickup",
      stage: "offer",
      title: "Authorised pick-up",
      owner: "family",
      requires: ["admfee"],
      desc: "Tell the school who may collect your child",
      action: "Add who may collect your child",
      cta: "Save pick-up people",
      details: [
        "Add everyone who may collect your child, parents included.",
        "The school hands your child over only to these people.",
      ],
      ready: ["A clear photo and the mobile number of each person"],
      sections: [
        createSection(
          "Pick-up people",
          [
            createField("pickup_name", "Name", "text", { required: true }),
            createField(
              "pickup_relationship",
              "Relationship to the child",
              "text",
              { required: true },
            ),
            createField("pickup_mobile", "Mobile", "tel", { required: true }),
            createField("pickup_photo", "Photo", "file", {
              required: true,
              accept: "JPG or PNG",
            }),
          ],
          { one: "Person", add: "Add another person", min: 1 },
        ),
      ],
    }),
    createStep({
      id: "transport",
      stage: "offer",
      title: "School transport",
      owner: "family",
      requires: ["admfee"],
      desc: "Tell the school if your child needs the school bus",
      action: "Choose school transport",
      cta: "Save transport",
      details: [
        "Say if your child needs the bus, and where from.",
        "The school confirms the route and the timing with you.",
      ],
      ready: ["The pick-up address and a nearby landmark"],
      sections: [
        createSection("School bus", [
          createField("bus_needed", "Does your child need the bus?", "seg", {
            required: true,
            options: ["Yes", "No"],
            width: "full",
          }),
          ...[
            createField("bus_trips", "Which trips", "seg", {
              required: true,
              options: ["Both ways", "To school", "From school"],
            }),
            createField("bus_landmark", "Nearby landmark", "text"),
            createField("bus_address", "Pick-up and drop address", "textarea", {
              required: true,
            }),
            createField("bus_contact", "Mobile for bus updates", "tel", {
              required: true,
            }),
          ].map((field) => ({
            ...field,
            when: { field: "bus_needed", op: "is" as const, value: "Yes" },
          })),
        ]),
      ],
    }),
    createStep({
      id: "uniform",
      stage: "offer",
      title: "Uniform sizes",
      owner: "family",
      skippable: true,
      requires: ["admfee"],
      desc: "Share your child's sizes so the uniform is ready before the first day",
      action: "Share uniform sizes",
      cta: "Send sizes",
      details: ["The school keeps the uniform ready in these sizes."],
      ready: ["Your child's clothing and shoe size"],
      sections: [
        createSection("Sizes", [
          createField("clothing_size", "Clothing size", "text", {
            required: true,
            placeholder: "e.g. 7 to 8 years",
          }),
          createField("shoe_size", "Shoe size", "text", { required: true }),
          createField("uniform_note", "Anything we should know", "textarea"),
        ]),
      ],
    }),
    createStep({
      id: "orientation",
      stage: "offer",
      title: "Parent orientation",
      owner: "admissions",
      skippable: true,
      requires: ["admfee"],
      desc: "Meet the teachers and learn how the school day works",
      action: "Your parent orientation",
      cta: "Save orientation",
      details: [
        "The school shares the date and place here.",
        "It covers the school day, the calendar and how to reach teachers.",
      ],
      ready: ["Any questions for the teachers"],
      sections: [
        createSection("Orientation", [
          createField("orientation_date", "Date", "date", { required: true }),
          createField("orientation_time", "Time", "text", { required: true }),
          createField("orientation_place", "Place or video call link", "text", {
            required: true,
            width: "full",
          }),
        ]),
      ],
    }),
    createStep({
      id: "joining",
      stage: "offer",
      title: "Joining details",
      owner: "admissions",
      requires: ["admfee"],
      desc: "Your child's first day, class and admission number",
      action: "Your child's first day",
      cta: "Save joining details",
      details: ["The school shares your child's class and first day here."],
      ready: ["Nothing. We will let you know here."],
      sections: [
        createSection("First day", [
          createField("joining_date", "First day at school", "date", {
            required: true,
          }),
          createField("reporting_time", "Reporting time", "text", {
            placeholder: "e.g. 8 am",
          }),
          createField("class_section", "Class and section", "text", {
            required: true,
          }),
          createField("class_teacher", "Class teacher", "text"),
          createField("admission_number", "Admission number", "text"),
          createField("first_day_note", "What to bring", "textarea", {
            help: "The family sees this",
          }),
        ]),
      ],
    }),
  ];
}

// Every step a school can add ready-made, in the usual order.
export function buildReadySteps(school: School): JourneyStep[] {
  const test = getStep(standard.build(school), "test");
  const steps = entranceTest
    .build(school)
    .map((step) => (step.id === "test" ? { ...test, enabled: true } : step));
  const [trial, ...afterOffer] = createExtraSteps();
  insertAfter(steps, trial, ({ id }) => id === "interview");
  getStep(steps, "review").requires.push(trial.id);
  return [...steps, ...afterOffer];
}

export function buildTemplate(
  id: string,
  school: School,
): JourneyDefinition & { template: string } {
  const template = TEMPLATES.find((item) => item.id === id) ?? standard;
  return {
    template: template.id,
    stages: [
      { id: "visit", label: "Visit" },
      { id: "offer", label: "Offer" },
    ],
    steps: template.build(school),
  };
}
