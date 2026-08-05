"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getFxRate,
  initialApiKeys,
  initialBalances,
  initialBeneficiaries,
  initialConversions,
  initialDisputes,
  initialLedger,
  initialOnboarding,
  initialPayments,
  initialProductRates,
  initialProfile,
  initialRibbonBalances,
  initialTransactions,
  initialTransfers,
  initialWebhooks,
} from "./mock-data";
import { nowLabel, todayLabel, uid } from "./format";
import type {
  ApiKey,
  BalanceRow,
  Beneficiary,
  Conversion,
  CurrencyCode,
  DisputeRow,
  LedgerEntry,
  OnboardingState,
  Payment,
  ProductRate,
  ProfileData,
  RibbonBalance,
  Transaction,
  Transfer,
  Webhook,
} from "./types";

interface AppState {
  balances: BalanceRow[];
  ribbon: RibbonBalance[];
  disputes: DisputeRow[];
  ledger: LedgerEntry[];
  conversions: Conversion[];
  payments: Payment[];
  transactions: Transaction[];
  beneficiaries: Beneficiary[];
  profile: ProfileData;
  actingAs: string;
  isActing: boolean;
  onboarding: OnboardingState;
  apiKeys: ApiKey[];
  webhooks: Webhook[];
  transfers: Transfer[];
  productRates: ProductRate[];
}

interface AppStore extends AppState {
  setActing: (company: string | null) => void;
  updateProfile: (patch: Partial<ProfileData>) => void;
  createConversion: (input: {
    sellCurrency: CurrencyCode;
    buyCurrency: CurrencyCode;
    sellAmount: number;
  }) => Conversion;
  createPayment: (input: {
    beneficiaryId: string;
    paymentType: string;
    amount: number;
    currency: CurrencyCode;
    reference: string;
    purpose: string;
  }) => Payment;
  addFunds: (currency: CurrencyCode, amount: number) => void;
  uploadDisputeEvidence: (id: string) => void;
  // Beneficiaries
  addBeneficiary: (input: Omit<Beneficiary, "id" | "status">) => Beneficiary;
  updateBeneficiary: (id: string, patch: Partial<Beneficiary>) => void;
  toggleBeneficiaryStatus: (id: string) => void;
  deleteBeneficiary: (id: string) => void;
  // Onboarding
  updateOnboarding: (patch: Partial<OnboardingState>) => void;
  uploadDocument: (id: string, fileName: string) => void;
  addDirector: (input: Omit<OnboardingState["directors"][0], "id">) => void;
  submitKyb: () => void;
  // Transfers
  createTransfer: (input: {
    fromAccount: string;
    toAccount: string;
    amount: number;
    currency: CurrencyCode;
    reference: string;
  }) => Transfer;
  // API Keys
  createApiKey: (input: {
    name: string;
    environment: "Live" | "Sandbox";
  }) => ApiKey;
  updateApiKey: (id: string, patch: Partial<Pick<ApiKey, "name">>) => void;
  revokeApiKey: (id: string) => void;
  deleteApiKey: (id: string) => void;
  // Webhooks
  createWebhook: (input: { url: string; events: string[] }) => Webhook;
  updateWebhook: (
    id: string,
    patch: Partial<Pick<Webhook, "url" | "events" | "status">>,
  ) => void;
  deleteWebhook: (id: string) => void;
  // Product rates
  toggleProductAssign: (id: string) => void;
  toggleProductStatus: (id: string) => void;
}

const AppStoreContext = createContext<AppStore | null>(null);

function adjustBalance(
  balances: BalanceRow[],
  currency: CurrencyCode,
  delta: number,
): BalanceRow[] {
  return balances.map((b) =>
    b.currency === currency ? { ...b, available: b.available + delta } : b,
  );
}

function adjustRibbon(
  ribbon: RibbonBalance[],
  currency: CurrencyCode,
  delta: number,
): RibbonBalance[] {
  const exists = ribbon.some((r) => r.currency === currency);
  if (!exists) {
    return [...ribbon, { currency, amount: Math.max(0, delta) }];
  }
  return ribbon.map((r) =>
    r.currency === currency
      ? { ...r, amount: Math.max(0, r.amount + delta) }
      : r,
  );
}

function maskKey(raw: string) {
  return `${raw.slice(0, 8)}••••••••${raw.slice(-4)}`;
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    balances: initialBalances,
    ribbon: initialRibbonBalances,
    disputes: initialDisputes,
    ledger: initialLedger,
    conversions: initialConversions,
    payments: initialPayments,
    transactions: initialTransactions,
    beneficiaries: initialBeneficiaries,
    profile: initialProfile,
    actingAs: initialProfile.companyFull,
    isActing: true,
    onboarding: initialOnboarding,
    apiKeys: initialApiKeys,
    webhooks: initialWebhooks,
    transfers: initialTransfers,
    productRates: initialProductRates,
  });

  const setActing = useCallback((company: string | null) => {
    setState((s) => ({
      ...s,
      isActing: Boolean(company),
      actingAs: company ?? s.profile.companyFull,
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<ProfileData>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  }, []);

  const createConversion = useCallback(
    (input: {
      sellCurrency: CurrencyCode;
      buyCurrency: CurrencyCode;
      sellAmount: number;
    }) => {
      const rate = getFxRate(input.sellCurrency, input.buyCurrency);
      const buyAmount = Number((input.sellAmount * rate).toFixed(2));
      const conversion: Conversion = {
        id: uid("CNV"),
        date: nowLabel(),
        sellCurrency: input.sellCurrency,
        sellAmount: input.sellAmount,
        buyCurrency: input.buyCurrency,
        buyAmount,
        rate,
        status: "Completed",
      };

      setState((s) => ({
        ...s,
        conversions: [conversion, ...s.conversions],
        balances: adjustBalance(
          adjustBalance(s.balances, input.sellCurrency, -input.sellAmount),
          input.buyCurrency,
          buyAmount,
        ),
        ribbon: adjustRibbon(
          adjustRibbon(s.ribbon, input.sellCurrency, -input.sellAmount),
          input.buyCurrency,
          buyAmount,
        ),
        transactions: [
          {
            id: uid("TX"),
            date: todayLabel(),
            type: "Conversion",
            counterparty: "FX Desk",
            reference: conversion.id,
            amount: -input.sellAmount,
            currency: input.sellCurrency,
            status: "Completed",
          },
          ...s.transactions,
        ],
        ledger: [
          {
            id: uid("LED"),
            date: todayLabel(),
            type: "Conversion",
            description: `Converted ${input.sellCurrency} → ${input.buyCurrency}`,
            amount: -input.sellAmount,
            currency: input.sellCurrency,
            balance:
              (s.balances.find((b) => b.currency === input.sellCurrency)
                ?.available ?? 0) - input.sellAmount,
            status: "Completed",
            reference: conversion.id,
          },
          ...s.ledger,
        ],
      }));

      return conversion;
    },
    [],
  );

  const createPayment = useCallback(
    (input: {
      beneficiaryId: string;
      paymentType: string;
      amount: number;
      currency: CurrencyCode;
      reference: string;
      purpose: string;
    }) => {
      const fee = input.paymentType === "SWIFT" ? 25 : 5;
      const paymentId = uid("PAY");
      const reference = input.reference || uid("REF");
      let beneficiaryName = "Unknown";

      setState((s) => {
        beneficiaryName =
          s.beneficiaries.find((b) => b.id === input.beneficiaryId)?.name ??
          "Unknown";
        const payment: Payment = {
          id: paymentId,
          date: todayLabel(),
          beneficiary: beneficiaryName,
          paymentType: input.paymentType,
          reference,
          amount: input.amount,
          currency: input.currency,
          fee,
          status: "Processing",
        };
        return {
          ...s,
          payments: [payment, ...s.payments],
          balances: adjustBalance(
            s.balances,
            input.currency,
            -(input.amount + fee),
          ),
          ribbon: adjustRibbon(s.ribbon, input.currency, -(input.amount + fee)),
          transactions: [
            {
              id: uid("TX"),
              date: todayLabel(),
              type: "Pay out",
              counterparty: payment.beneficiary,
              reference: payment.reference,
              amount: -input.amount,
              currency: input.currency,
              status: "Pending",
            },
            ...s.transactions,
          ],
        };
      });

      window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          payments: prev.payments.map((p) =>
            p.id === paymentId ? { ...p, status: "Completed" } : p,
          ),
          transactions: prev.transactions.map((t) =>
            t.reference === reference ? { ...t, status: "Completed" } : t,
          ),
        }));
      }, 2500);

      return {
        id: paymentId,
        date: todayLabel(),
        beneficiary: beneficiaryName,
        paymentType: input.paymentType,
        reference,
        amount: input.amount,
        currency: input.currency,
        fee,
        status: "Processing" as const,
      };
    },
    [],
  );

  const addFunds = useCallback((currency: CurrencyCode, amount: number) => {
    const ref = uid("COL");
    setState((s) => ({
      ...s,
      balances: adjustBalance(s.balances, currency, amount),
      ribbon: adjustRibbon(s.ribbon, currency, amount),
      ledger: [
        {
          id: uid("LED"),
          date: todayLabel(),
          type: "Pay in",
          description: "Collect / add funds",
          amount,
          currency,
          balance:
            (s.balances.find((b) => b.currency === currency)?.available ?? 0) +
            amount,
          status: "Completed",
          reference: ref,
        },
        ...s.ledger,
      ],
      transactions: [
        {
          id: uid("TX"),
          date: todayLabel(),
          type: "Collect",
          counterparty: "Add funds",
          reference: ref,
          amount,
          currency,
          status: "Completed",
        },
        ...s.transactions,
      ],
    }));
  }, []);

  const uploadDisputeEvidence = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      disputes: s.disputes.map((d) =>
        d.id === id
          ? { ...d, action: "Evidence uploaded", status: "Solved" }
          : d,
      ),
    }));
  }, []);

  const addBeneficiary = useCallback(
    (input: Omit<Beneficiary, "id" | "status">) => {
      const beneficiary: Beneficiary = {
        ...input,
        id: uid("BEN"),
        status: "Active",
      };
      setState((s) => ({
        ...s,
        beneficiaries: [beneficiary, ...s.beneficiaries],
      }));
      return beneficiary;
    },
    [],
  );

  const updateBeneficiary = useCallback(
    (id: string, patch: Partial<Beneficiary>) => {
      setState((s) => ({
        ...s,
        beneficiaries: s.beneficiaries.map((b) =>
          b.id === id ? { ...b, ...patch } : b,
        ),
      }));
    },
    [],
  );

  const toggleBeneficiaryStatus = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      beneficiaries: s.beneficiaries.map((b) =>
        b.id === id
          ? { ...b, status: b.status === "Active" ? "Inactive" : "Active" }
          : b,
      ),
    }));
  }, []);

  const deleteBeneficiary = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      beneficiaries: s.beneficiaries.filter((b) => b.id !== id),
    }));
  }, []);

  const updateOnboarding = useCallback((patch: Partial<OnboardingState>) => {
    setState((s) => ({ ...s, onboarding: { ...s.onboarding, ...patch } }));
  }, []);

  const uploadDocument = useCallback((id: string, fileName: string) => {
    setState((s) => ({
      ...s,
      onboarding: {
        ...s.onboarding,
        documents: s.onboarding.documents.map((d) =>
          d.id === id
            ? {
                ...d,
                status: "Uploaded",
                fileName,
                uploadedAt: todayLabel(),
              }
            : d,
        ),
        kybStatus:
          s.onboarding.kybStatus === "Not started"
            ? "In progress"
            : s.onboarding.kybStatus,
      },
    }));
  }, []);

  const addDirector = useCallback(
    (input: Omit<OnboardingState["directors"][0], "id">) => {
      setState((s) => ({
        ...s,
        onboarding: {
          ...s.onboarding,
          directors: [
            ...s.onboarding.directors,
            { ...input, id: uid("DIR") },
          ],
        },
      }));
    },
    [],
  );

  const submitKyb = useCallback(() => {
    setState((s) => ({
      ...s,
      onboarding: {
        ...s.onboarding,
        kybStatus: "Under review",
        documents: s.onboarding.documents.map((d) =>
          d.status === "Uploaded" ? { ...d, status: "Approved" } : d,
        ),
      },
    }));
    window.setTimeout(() => {
      setState((s) => ({
        ...s,
        onboarding: { ...s.onboarding, kybStatus: "Approved" },
      }));
    }, 3000);
  }, []);

  const createTransfer = useCallback(
    (input: {
      fromAccount: string;
      toAccount: string;
      amount: number;
      currency: CurrencyCode;
      reference: string;
    }) => {
      const transfer: Transfer = {
        id: uid("TR"),
        date: todayLabel(),
        fromAccount: input.fromAccount,
        toAccount: input.toAccount,
        amount: input.amount,
        currency: input.currency,
        reference: input.reference || uid("INTR"),
        status: "Processing",
      };
      setState((s) => ({
        ...s,
        transfers: [transfer, ...s.transfers],
        transactions: [
          {
            id: uid("TX"),
            date: todayLabel(),
            type: "Transfer",
            counterparty: `${input.fromAccount} → ${input.toAccount}`,
            reference: transfer.reference,
            amount: -input.amount,
            currency: input.currency,
            status: "Pending",
          },
          ...s.transactions,
        ],
      }));
      window.setTimeout(() => {
        setState((s) => ({
          ...s,
          transfers: s.transfers.map((t) =>
            t.id === transfer.id ? { ...t, status: "Completed" } : t,
          ),
          transactions: s.transactions.map((t) =>
            t.reference === transfer.reference
              ? { ...t, status: "Completed" }
              : t,
          ),
        }));
      }, 2000);
      return transfer;
    },
    [],
  );

  const createApiKey = useCallback(
    (input: { name: string; environment: "Live" | "Sandbox" }) => {
      const prefix = input.environment === "Live" ? "dz_live_" : "dz_test_";
      const raw = `${prefix}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
      const key: ApiKey = {
        id: uid("AK"),
        name: input.name,
        keyPreview: maskKey(raw),
        fullKey: raw,
        createdAt: todayLabel(),
        lastUsed: "—",
        status: "Active",
        environment: input.environment,
      };
      setState((s) => ({ ...s, apiKeys: [key, ...s.apiKeys] }));
      return key;
    },
    [],
  );

  const updateApiKey = useCallback(
    (id: string, patch: Partial<Pick<ApiKey, "name">>) => {
      setState((s) => ({
        ...s,
        apiKeys: s.apiKeys.map((k) => (k.id === id ? { ...k, ...patch } : k)),
      }));
    },
    [],
  );

  const revokeApiKey = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      apiKeys: s.apiKeys.map((k) =>
        k.id === id ? { ...k, status: "Revoked" } : k,
      ),
    }));
  }, []);

  const deleteApiKey = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      apiKeys: s.apiKeys.filter((k) => k.id !== id),
    }));
  }, []);

  const createWebhook = useCallback(
    (input: { url: string; events: string[] }) => {
      const hook: Webhook = {
        id: uid("WH"),
        url: input.url,
        events: input.events,
        status: "Active",
        secret: `whsec_${Math.random().toString(36).slice(2, 14)}`,
        createdAt: todayLabel(),
      };
      setState((s) => ({ ...s, webhooks: [hook, ...s.webhooks] }));
      return hook;
    },
    [],
  );

  const updateWebhook = useCallback(
    (
      id: string,
      patch: Partial<Pick<Webhook, "url" | "events" | "status">>,
    ) => {
      setState((s) => ({
        ...s,
        webhooks: s.webhooks.map((w) => (w.id === id ? { ...w, ...patch } : w)),
      }));
    },
    [],
  );

  const deleteWebhook = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      webhooks: s.webhooks.filter((w) => w.id !== id),
    }));
  }, []);

  const toggleProductAssign = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      productRates: s.productRates.map((p) =>
        p.id === id ? { ...p, assigned: !p.assigned } : p,
      ),
    }));
  }, []);

  const toggleProductStatus = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      productRates: s.productRates.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "Active" ? "Inactive" : "Active" }
          : p,
      ),
    }));
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      ...state,
      setActing,
      updateProfile,
      createConversion,
      createPayment,
      addFunds,
      uploadDisputeEvidence,
      addBeneficiary,
      updateBeneficiary,
      toggleBeneficiaryStatus,
      deleteBeneficiary,
      updateOnboarding,
      uploadDocument,
      addDirector,
      submitKyb,
      createTransfer,
      createApiKey,
      updateApiKey,
      revokeApiKey,
      deleteApiKey,
      createWebhook,
      updateWebhook,
      deleteWebhook,
      toggleProductAssign,
      toggleProductStatus,
    }),
    [
      state,
      setActing,
      updateProfile,
      createConversion,
      createPayment,
      addFunds,
      uploadDisputeEvidence,
      addBeneficiary,
      updateBeneficiary,
      toggleBeneficiaryStatus,
      deleteBeneficiary,
      updateOnboarding,
      uploadDocument,
      addDirector,
      submitKyb,
      createTransfer,
      createApiKey,
      updateApiKey,
      revokeApiKey,
      deleteApiKey,
      createWebhook,
      updateWebhook,
      deleteWebhook,
      toggleProductAssign,
      toggleProductStatus,
    ],
  );

  return (
    <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
