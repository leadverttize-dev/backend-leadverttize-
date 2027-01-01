export type DemoRequestStatus =
  | "new"
  | "contacted"
  | "scheduled"
  | "completed"
  | "archived";

export type PlanInterest =
  | "starter"
  | "growth"
  | "professional"
  | "enterprise"
  | "undecided";

export type CompanyType =
  | "real_estate_agency"
  | "property_developer"
  | "brokerage_group"
  | "other";

export type TargetMarket = "dubai_uae" | "united_kingdom" | "pakistan" | "other";

export interface DemoRequestRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  companyType: CompanyType;
  market: TargetMarket;
  planInterest: PlanInterest;
  databaseSize?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  timezone: string;
  notes?: string;
  consent: {
    accepted: true;
    source: string;
    acceptedAt: string;
  };
  metadata: {
    userAgent?: string;
    sourcePage: string;
  };
  status: DemoRequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PilotUpdateSubscriber {
  id: string;
  email: string;
  market: TargetMarket;
  consentAcceptedAt: string;
  createdAt: string;
}

export interface StoreSchema {
  demoRequests: DemoRequestRecord[];
  pilotSubscribers: PilotUpdateSubscriber[];
}
