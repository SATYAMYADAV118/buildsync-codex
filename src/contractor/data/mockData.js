export const contractorProfile = {
    id: "con_12345",
    business_name: "Smith Built Construction",
    status: "approved", // draft, submitted, under_review, approved, rejected, suspended
    service_radius: 25,
    location: "Austin, TX (78701)",
    completion_score: 95,
    bio: "We are a family-owned construction business specializing in remodels, roofing, and additions. Licensed and insured with over 20 years of experience in the Austin metro area.",
    joined_at: "2025-01-15T00:00:00Z",
    contact: {
        email: "john@smithbuilt.com",
        phone: "(512) 555-0199",
        website: "https://smithbuilt.com"
    },
    services: [
        { id: "srv_roofing", name: "Roofing" },
        { id: "srv_kitchen", name: "Kitchen Remodel" },
        { id: "srv_bath", name: "Bathroom Remodel" }
    ],
    documents: [
        { type: "liability_insurance", status: "verified", url: "#" },
        { type: "contractor_license", status: "verified", url: "#" },
        { type: "w9", status: "pending", url: "#" }
    ]
};

export const contractorLeads = [
    {
        id: "lead_001",
        status: "new", // new, invited, accepted, rejected, connected, closed
        category: "Kitchen Remodel",
        budget: "$15k - $25k",
        timeline: "Next 1-2 Months",
        location: "Round Rock, TX (78664)",
        project_details: "Looking to completely gut our 1990s kitchen and put in an island, new cabinets, and modern appliances.",
        homeowner: "Mike D.",
        invited_at: "2025-10-25T14:30:00Z"
    },
    {
        id: "lead_002",
        status: "accepted",
        category: "Roofing",
        budget: "Not sure / Need Quote",
        timeline: "ASAP",
        location: "Austin, TX (78704)",
        project_details: "Lost a bunch of shingles in the last storm. Need inspection and likely full replacement. Roof is ~15 years old.",
        homeowner: "Sarah W.",
        invited_at: "2025-10-24T09:15:00Z"
    },
    {
        id: "lead_003",
        status: "rejected",
        category: "Bathroom Remodel",
        budget: "$5k - $10k",
        timeline: "Flexible",
        location: "Cedar Park, TX (78613)",
        project_details: "Want to convert a tub into a walk-in shower. Pretty simple job.",
        homeowner: "David L.",
        invited_at: "2025-10-20T11:00:00Z"
    }
];
