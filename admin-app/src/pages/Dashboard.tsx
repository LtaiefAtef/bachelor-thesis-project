import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllClaims } from "../api/claim";
import { getAllContracts } from "../api/contract";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Avatar,
  Divider,
  LinearProgress,
  Grid ,
  Stack,
  CircularProgress,
} from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import {
  DirectionsCar,
  Gavel,
  Shield,
  Assignment,
  AttachMoney,
  VerifiedUser,
} from "@mui/icons-material";

// ─────────────────────────────────────────────
// Theme
// ─────────────────────────────────────────────

const theme = {
  bg: "#f5f6fa",
  surface: "#ffffff",
  card: "#ffffff",
  border: "#e2e5ef",
  accent: "#3b6ff0",
  accentLight: "#2558d8",
  success: "#16a34a",
  warning: "#d97706",
  danger: "#dc2626",
  muted: "#6b7280",
  text: "#1a1d2e",
  textSub: "#4b5563",
} as const;

const cardSx: SxProps<Theme> = {
  background: theme.card,
  border: `1px solid ${theme.border}`,
  borderRadius: 3,
  boxShadow: "none",
};

// ─────────────────────────────────────────────
// Domain Types
// ─────────────────────────────────────────────

interface Driver {
  fullName?: string;
}

interface Injuries {
  anyInjuries?: boolean;
}

interface OtherVehiclesDamaged {
  otherVehicleInvolved?: boolean;
  numberOfVehicles?: number;
}

interface Signature {
  signed?: boolean;
}

interface Signatures {
  vehicleA?: Signature;
  vehicleB?: Signature;
}

interface Witness {
  name?: string;
}

export interface Claim {
  claimId?: string;
  status?: string;
  accidentDate?: string;
  accidentLocation?: string;
  driver?: {
    driverA?: Driver;
    driverB?: Driver;
  };
  injuries?: Injuries;
  otherVehiclesDamaged?: OtherVehiclesDamaged;
  signatures?: Signatures;
  witnesses?: Witness[];
}

export interface Contract {
  id?: string;
  contractNumber?: string;
  status?: 'In Progress' | 'Expired' | 'Suspended';
  client?: string;
  insuranceCompany?: string;
  pack?: string;
  type?: string;
  brand?: string | null;
  registration?: string;
  marketValue?: string | number;
  totalPremium?: string | number;
  netPremium?: string | number;
  fees?: string | number;
  taxes?: string | number;
  fg?: string | number;
  paymentMethod?: string;
  drivingLicenseNumber?: string;
  startDate?: string;
  endDate?: string;
}

type TabKey = "overview" | "claims" | "contracts";

// ─────────────────────────────────────────────
// Utility helpers
// ─────────────────────────────────────────────

function parsePremium(contract: Contract): number {
  const raw = contract.totalPremium ?? 0;
  const val = parseFloat(String(raw).replace(/[^0-9.]/g, ""));
  return isNaN(val) ? 0 : val;
}

function groupByStatus(contracts: Contract[]): Record<string, number> {
  return contracts.reduce<Record<string, number>>((acc, c) => {
    const s = c.status ?? "Unknown";
    acc[s] = (acc[s] ?? 0) + 1;
    return acc;
  }, {});
}

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}

function StatCard({ icon, label, value, sub, color = theme.accent }: StatCardProps) {
  return (
    <Card sx={{ ...cardSx, height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box>
            <Typography
              variant="body2"
              sx={{ color: theme.textSub, fontSize: 12, mb: 0.5, textTransform: "uppercase", letterSpacing: 1 }}
            >
              {label}
            </Typography>
            <Typography variant="h5" sx={{ color: theme.text, fontWeight: 700, lineHeight: 1.1 }}>
              {value}
            </Typography>
            {sub && (
              <Typography variant="caption" sx={{ color: theme.muted, fontSize: 11, mt: 0.5, display: "block" }}>
                {sub}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              background: `${color}22`,
              borderRadius: 2,
              p: 1,
              display: "flex",
              alignItems: "center",
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

interface SectionLabelProps {
  children: React.ReactNode;
}

function SectionLabel({ children }: SectionLabelProps) {
  return (
    <Typography
      variant="overline"
      sx={{ color: theme.textSub, fontSize: 11, letterSpacing: 1.5, mb: 1.5, display: "block" }}
    >
      {children}
    </Typography>
  );
}

interface FieldRowProps {
  label: string;
  value?: string | number | null;
  highlight?: boolean;
}

function FieldRow({ label, value, highlight = false }: FieldRowProps) {
  return (
    <Stack direction="row" sx={{ py: 0.8, justifyContent: "space-between", alignItems: "center" }}>
      <Typography variant="body2" sx={{ color: theme.muted, fontSize: 13 }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: highlight ? theme.accentLight : theme.text,
          fontSize: 13,
          fontWeight: highlight ? 600 : 400,
          textAlign: "right",
          maxWidth: "55%",
        }}
      >
        {value ?? "—"}
      </Typography>
    </Stack>
  );
}

// ─────────────────────────────────────────────
// Tab nav
// ─────────────────────────────────────────────

interface TabNavProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

const ALL_TABS: TabKey[] = ["overview", "claims", "contracts"];

function TabNav({ active, onChange }: TabNavProps) {
  return (
    <Stack direction="row" sx={{ gap: 1 }}>
      {ALL_TABS.map((t) => (
        <Box
          key={t}
          onClick={() => onChange(t)}
          sx={{
            px: 2,
            py: 0.8,
            borderRadius: 2,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 500,
            background: active === t ? `${theme.accent}22` : "transparent",
            color: active === t ? theme.accentLight : theme.muted,
            border: `1px solid ${active === t ? `${theme.accent}44` : "transparent"}`,
            textTransform: "capitalize",
            transition: "all 0.15s",
          }}
        >
          {t}
        </Box>
      ))}
    </Stack>
  );
}

// ─────────────────────────────────────────────
// Overview tab
// ─────────────────────────────────────────────

interface OverviewTabProps {
  claims: Claim[];
  contracts: Contract[];
  totalContracts: number;
  totalClaims: number;
  activeClaims: number;
  totalPremium: number;
  claimsByInjury: { withInjury: number; noInjury: number };
  contractsByStatus: Record<string, number>;
  onTabChange: (tab: TabKey) => void;
}

function OverviewTab({
  claims,
  contracts,
  totalContracts,
  totalClaims,
  activeClaims,
  totalPremium,
  claimsByInjury,
  contractsByStatus,
  onTabChange,
}: OverviewTabProps) {
  return (
    <Box>
      {/* Stat cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            icon={<Shield sx={{ color: theme.accent, fontSize: 20 }} />}
            label="Total Contracts"
            value={totalContracts}
            sub="All policies"
            color={theme.accent}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            icon={<Gavel sx={{ color: theme.warning, fontSize: 20 }} />}
            label="Total Claims"
            value={totalClaims}
            sub={`${activeClaims} active`}
            color={theme.warning}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            icon={<AttachMoney sx={{ color: theme.success, fontSize: 20 }} />}
            label="Total Premiums"
            value={`${totalPremium.toFixed(0)} TND`}
            sub="Across all contracts"
            color={theme.success}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            icon={<Assignment sx={{ color: theme.danger, fontSize: 20 }} />}
            label="Injury Claims"
            value={claimsByInjury.withInjury}
            sub={`${claimsByInjury.noInjury} without injury`}
            color={theme.danger}
          />
        </Grid>
      </Grid>

      {/* Detail panels */}
      <Grid container spacing={3}>
        {/* Recent claims */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={cardSx}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <SectionLabel>Recent Claims</SectionLabel>
                <Typography
                  variant="caption"
                  sx={{ color: theme.accent, cursor: "pointer", fontSize: 12 }}
                  onClick={() => onTabChange("claims")}
                >
                  View all →
                </Typography>
              </Stack>

              {claims.length === 0 ? (
                <Typography sx={{ color: theme.muted, fontSize: 13 }}>No claims found.</Typography>
              ) : (
                claims.slice(0, 5).map((claim, i) => (
                  <Box key={claim.claimId ?? i}>
                    <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 1 }}>
                      <Stack direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 30,
                            height: 30,
                            background: `${theme.warning}22`,
                            color: theme.warning,
                            fontSize: 11,
                          }}
                        > 
                          {(claim.claimId ?? "C").slice(-2)}
                        </Avatar>
                        <Box>
                          <Typography sx={{ color: theme.text, fontSize: 13, fontWeight: 500 }}>
                            {claim.claimId ?? "—"}
                          </Typography>
                          <Typography variant="caption" sx={{ color: theme.muted }}>
                            {claim.accidentDate ?? "—"}
                          </Typography>
                        </Box>
                      </Stack>
                      <Chip
                        label={claim.injuries?.anyInjuries ? "Injury" : "No Injury"}
                        size="small"
                        sx={{
                          background: claim.injuries?.anyInjuries
                            ? `${theme.danger}22`
                            : `${theme.success}22`,
                          color: claim.injuries?.anyInjuries ? theme.danger : theme.success,
                          fontSize: 10,
                        }}
                      />
                    </Stack>
                    {i < Math.min(claims.length, 5) - 1 && (
                      <Divider sx={{ borderColor: theme.border }} />
                    )}
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent contracts */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={cardSx}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <SectionLabel>Recent Contracts</SectionLabel>
                <Typography
                  variant="caption"
                  sx={{ color: theme.accent, cursor: "pointer", fontSize: 12 }}
                  onClick={() => onTabChange("contracts")}
                >
                  View all →
                </Typography>
              </Stack>

              {contracts.length === 0 ? (
                <Typography sx={{ color: theme.muted, fontSize: 13 }}>No contracts found.</Typography>
              ) : (
                contracts.slice(0, 5).map((contract, i) => (
                  <Box key={contract.contractNumber ?? i}>
                    <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 1 }}>
                      <Stack direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 30,
                            height: 30,
                            background: `${theme.accent}22`,
                            color: theme.accent,
                            fontSize: 11,
                          }}
                        >
                          <DirectionsCar sx={{ fontSize: 15 }} />
                        </Avatar>
                        <Box>
                          <Typography sx={{ color: theme.text, fontSize: 13, fontWeight: 500 }}>
                            {contract.contractNumber ?? "—"}
                          </Typography>
                          <Typography variant="caption" sx={{ color: theme.muted }}>
                            {contract.client ?? "—"}
                          </Typography>
                        </Box>
                      </Stack>
                      <Chip
                        label={contract.status ?? "Unknown"}
                        size="small"
                        sx={{
                          background:
                            contract.status === "In Progress"
                              ? `${theme.success}22`
                              : contract.status === "Expired"
                              ? `${theme.danger}22`
                              : `${theme.warning}22`,
                          color: contract.status === "In Progress"
                            ? theme.success
                            :contract.status === "Expired"
                            ? theme.danger
                            : theme.warning,
                          fontSize: 10,
                        }}
                      />
                    </Stack>
                    {i < Math.min(contracts.length, 5) - 1 && (
                      <Divider sx={{ borderColor: theme.border }} />
                    )}
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Contracts by status */}
        {Object.keys(contractsByStatus).length > 0 && (
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={cardSx}>
              <CardContent sx={{ p: 3 }}>
                <SectionLabel>Contracts by Status</SectionLabel>
                {Object.entries(contractsByStatus).map(([status, count]) => (
                  <Box key={status} sx={{ mb: 1.5 }}>
                    <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.5 }}>
                      <Typography variant="caption" sx={{ color: theme.textSub, fontSize: 12 }}>
                        {status}
                      </Typography>
                      <Typography variant="caption" sx={{ color: theme.text, fontSize: 12 }}>
                        {count}
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={(count / totalContracts) * 100}
                      sx={{
                        height: 5,
                        borderRadius: 3,
                        background: theme.border,
                        "& .MuiLinearProgress-bar": { background: theme.accent, borderRadius: 3 },
                      }}
                    />
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

// ─────────────────────────────────────────────
// Claims list tab
// ─────────────────────────────────────────────

interface ClaimsTabProps {
  claims: Claim[];
  totalClaims: number;
}

function ClaimsTab({ claims, totalClaims }: ClaimsTabProps) {
  return (
    <Box>
      <Typography variant="h6" sx={{ color: theme.text, fontWeight: 700, mb: 3 }}>
        All Claims{" "}
        <Chip
          label={totalClaims}
          size="small"
          sx={{ ml: 1, background: `${theme.warning}22`, color: theme.warning }}
        />
      </Typography>

      <Grid container spacing={2}>
        {claims.length === 0 ? (
          <Grid size={12}>
            <Typography sx={{ color: theme.muted }}>No claims found.</Typography>
          </Grid>
        ) : (
          claims.map((claim, i) => (
            <Grid size={{ xs: 12, md: 6 }} key={claim.claimId ?? i}>
              <Card
                sx={{
                  ...cardSx,
                  cursor: "pointer",
                  "&:hover": { borderColor: `${theme.accent}55` },
                  transition: "border-color 0.2s",
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                    <Box>
                      <Typography sx={{ color: theme.text, fontWeight: 600, fontSize: 14 }}>
                        {claim.claimId ?? "—"}
                      </Typography>
                      <Typography variant="caption" sx={{ color: theme.muted }}>
                        {claim.accidentDate ?? "—"}
                      </Typography>
                    </Box>
                    <Stack direction="row" sx={{ justifyContent: "flex-end", flexWrap: "wrap", gap: 0.5 }}>
                      {claim.injuries?.anyInjuries && (
                        <Chip
                          label="Injury"
                          size="small"
                          sx={{ background: `${theme.danger}22`, color: theme.danger, fontSize: 10 }}
                        />
                      )}
                      {claim.otherVehiclesDamaged?.otherVehicleInvolved && (
                        <Chip
                          label="Multi-vehicle"
                          size="small"
                          sx={{ background: `${theme.warning}22`, color: theme.warning, fontSize: 10 }}
                        />
                      )}
                    </Stack>
                  </Stack>

                  <Divider sx={{ borderColor: theme.border, mb: 1.5 }} />

                  <FieldRow label="Location" value={claim.accidentLocation} />
                  <FieldRow label="Driver A" value={claim.driver?.driverA?.fullName} />
                  <FieldRow label="Driver B" value={claim.driver?.driverB?.fullName} />
                  <FieldRow label="Vehicles" value={claim.otherVehiclesDamaged?.numberOfVehicles ?? 1} />
                  <FieldRow label="Witnesses" value={claim.witnesses?.length ?? 0} />

                  <Stack direction="row" sx={{ gap: 1, mt: 1.5 }}>
                    {claim.signatures?.vehicleA?.signed && (
                      <Chip
                        icon={<VerifiedUser sx={{ fontSize: 11, color: `${theme.success} !important` }} />}
                        label="A Signed"
                        size="small"
                        sx={{ background: `${theme.success}15`, color: theme.success, fontSize: 10 }}
                      />
                    )}
                    {claim.signatures?.vehicleB?.signed && (
                      <Chip
                        icon={<VerifiedUser sx={{ fontSize: 11, color: `${theme.success} !important` }} />}
                        label="B Signed"
                        size="small"
                        sx={{ background: `${theme.success}15`, color: theme.success, fontSize: 10 }}
                      />
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>
    </Box>
  );
}

// ─────────────────────────────────────────────
// Contracts list tab
// ─────────────────────────────────────────────

interface ContractsTabProps {
  contracts: Contract[];
  totalContracts: number;
}

function ContractsTab({ contracts, totalContracts }: ContractsTabProps) {
  return (
    <Box>
      <Typography variant="h6" sx={{ color: theme.text, fontWeight: 700, mb: 3 }}>
        All Contracts{" "}
        <Chip
          label={totalContracts}
          size="small"
          sx={{ ml: 1, background: `${theme.accent}22`, color: theme.accent }}
        />
      </Typography>

      <Grid container spacing={2}>
        {contracts.length === 0 ? (
          <Grid size={12}>
            <Typography sx={{ color: theme.muted }}>No contracts found.</Typography>
          </Grid>
        ) : (
          contracts.map((contract, i) => (
            <Grid size={{ xs: 12, md: 6 }} key={contract.contractNumber ?? i}>
              <Card
                sx={{
                  ...cardSx,
                  cursor: "pointer",
                  "&:hover": { borderColor: `${theme.accent}55` },
                  transition: "border-color 0.2s",
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                    <Box>
                      <Typography sx={{ color: theme.text, fontWeight: 600, fontSize: 14 }}>
                        {contract.contractNumber ?? "—"}
                      </Typography>
                      <Typography variant="caption" sx={{ color: theme.muted }}>
                        {contract.client ?? "—"}
                      </Typography>
                    </Box>
                    <Chip
                      label={contract.status ?? "Unknown"}
                      size="small"
                      sx={{
                        background:
                          contract.status === "In Progress"
                            ? `${theme.success}22`
                            :contract.status === "Expired"
                            ? `${theme.danger}22`
                            : `${theme.warning}22`,
                        color: contract.status === "In Progress"
                            ? theme.success
                            :contract.status === "Expired"
                            ? theme.danger
                            : theme.warning,
                        fontSize: 10,
                      }}
                    />
                  </Stack>

                  <Divider sx={{ borderColor: theme.border, mb: 1.5 }} />

                  <FieldRow label="Insurance Co." value={contract.insuranceCompany} />
                  <FieldRow label="Pack" value={contract.pack} />
                  <FieldRow label="Type" value={contract.type} />
                  <FieldRow label="Payment Method" value={contract.paymentMethod} />
                  <FieldRow label="Registration" value={contract.registration} highlight />
                  <FieldRow label="Brand" value={contract.brand ?? "—"} />
                  <FieldRow label="Market Value" value={contract.marketValue ?? "—"} />
                  <FieldRow label="Net Premium" value={contract.netPremium ?? "—"} />
                  <FieldRow label="Total Premium" value={contract.totalPremium} highlight />
                  <FieldRow label="Start Date" value={contract.startDate} />
                  <FieldRow label="Valid Until" value={contract.endDate} />
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>
    </Box>
  );
}

// ─────────────────────────────────────────────
// Loading screen
// ─────────────────────────────────────────────

function LoadingScreen() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: theme.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: theme.text,
      }}
    >
      <Stack sx={{ alignItems: "center", gap: 2 }}>
        <CircularProgress sx={{ color: theme.accent }} />
        <Typography sx={{ color: theme.muted, fontSize: 13 }}>Loading dashboard data...</Typography>
      </Stack>
    </Box>
  );
}

// ─────────────────────────────────────────────
// Dashboard (main)
// ─────────────────────────────────────────────

export default function Dashboard() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [tab, setTab] = useState<TabKey>("overview");
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchAll() {
      try {
        setLoading(true);
        const [claimsData, contractsData] = await Promise.all([
          getAllClaims().catch((err: unknown) => {
            console.error("Error fetching claims", err);
            return [] as Claim[];
          }),
          getAllContracts().catch((err: unknown) => {
            console.error("Error fetching contracts", err);
            return [] as Contract[];
          }),
        ]);
        setClaims(claimsData);
        setContracts(contractsData);
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, []);

  // Derived stats
  const totalContracts = contracts.length;
  const totalClaims = claims.length;
  const activeClaims = claims.filter((c) => c.status === "In Progress" || !c.status).length;
  const totalPremium = contracts.reduce((sum, c) => sum + parsePremium(c), 0);
  const contractsByStatus = groupByStatus(contracts);
  const claimsByInjury = {
    withInjury: claims.filter((c) => c.injuries?.anyInjuries).length,
    noInjury: claims.filter((c) => !c.injuries?.anyInjuries).length,
  };

  if (loading) return <LoadingScreen />;

  return (
    <Box sx={{ minHeight: "100vh", background: theme.bg, color: theme.text, fontFamily: "'DM Sans', sans-serif" }}>
      {/* Header */}
      <Box
        sx={{
          px: 4,
          py: 3,
          borderBottom: `1px solid ${theme.border}`,
          background: theme.surface,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
          <Box sx={{ background: `${theme.accent}22`, p: 0.8, borderRadius: 2, display: "flex" }}>
            <Shield sx={{ color: theme.accent, fontSize: 22 }} />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: theme.text, lineHeight: 1.1, letterSpacing: -0.3 }}
            >
              Dashboard
            </Typography>
            <Typography variant="caption" sx={{ color: theme.muted }}>
              Overall view of the application
            </Typography>
          </Box>
        </Stack>

        <TabNav active={tab} onChange={setTab} />
      </Box>

      {/* Content */}
      <Box sx={{ p: 4 }}>
        {tab === "overview" && (
          <OverviewTab
            claims={claims}
            contracts={contracts}
            totalContracts={totalContracts}
            totalClaims={totalClaims}
            activeClaims={activeClaims}
            totalPremium={totalPremium}
            claimsByInjury={claimsByInjury}
            contractsByStatus={contractsByStatus}
            onTabChange={setTab}
          />
        )}
        {tab === "claims" && <ClaimsTab claims={claims} totalClaims={totalClaims} />}
        {tab === "contracts" && <ContractsTab contracts={contracts} totalContracts={totalContracts} />}
      </Box>
    </Box>
  );
}