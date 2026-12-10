/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import type { CalendarDate } from "@internationalized/date";
import { parseDate } from "@internationalized/date";
import { memo, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  RiAddLine,
  RiAlertLine,
  RiDeleteBinLine,
  RiErrorWarningLine,
  RiFileList3Line,
  RiFilter3Line,
  RiRefreshLine,
} from "@remixicon/react";
import { StatCards } from "@/components/application/dashboard/stat-cards";
import type { Stat } from "@/components/application/dashboard/stat-cards";
import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { Pagination } from "@/components/base/pagination/pagination";
import { SearchField } from "@/components/base/search-field/search-field";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { AdminLogEntry } from "@/db/services/adminAuditService";
import { cx } from "@/utils/cx";

interface AuditLogsTabProps {
  isLoading: boolean;
}

interface AuditLogFilters {
  actions: string[];
  entityTypes: string[];
  severities: string[];
  dateFrom: string;
  dateTo: string;
  search: string;
  adminUserId: string;
}

interface AuditLogStatistics {
  totalLogs: number;
  logsByAction: Record<string, number>;
  logsByEntityType: Record<string, number>;
  logsBySeverity: Record<string, number>;
  recentActivity: AdminLogEntry[];
  topAdmins: Array<{ adminUsername: string; count: number }>;
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

const EMPTY_FILTERS: AuditLogFilters = {
  actions: [],
  entityTypes: [],
  severities: [],
  dateFrom: "",
  dateTo: "",
  search: "",
  adminUserId: "",
};

const ACTION_OPTIONS = ["create", "update", "delete", "login", "logout", "view", "export", "import", "seed", "migrate", "configure"];
const ENTITY_TYPE_OPTIONS = ["user", "discussion", "reply", "chart", "event", "category", "tag", "premium_feature", "admin_setting", "analytics", "system"];
const SEVERITY_OPTIONS = ["low", "medium", "high", "critical"];

const SEVERITY_COLORS: Record<string, ChipColor> = {
  low: "lime",
  medium: "yellow",
  high: "orange",
  critical: "rose",
};

const ACTION_COLORS: Record<string, ChipColor> = {
  create: "lime",
  update: "blue",
  delete: "rose",
  login: "purple",
  logout: "purple",
};

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const SKELETON_ROWS = [0, 1, 2, 3, 4, 5];
const SEARCH_DEBOUNCE_MS = 300;

function datePart(value: string): CalendarDate | null {
  if (!value) return null;
  try {
    return parseDate(value.slice(0, 10));
  } catch {
    return null;
  }
}

function titleCase(value: string): string {
  const text = value.split("_").join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatDate(date: Date | string | null | undefined) {
  try {
    if (!date) return "N/A";
    const dateObj = typeof date === "string" ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return "Invalid Date";
    return DATE_FORMAT.format(dateObj);
  } catch (err) {
    console.error("Date formatting error:", err, "Date value:", date);
    return "Invalid Date";
  }
}

function FilterGroup({ label, children, scroll }: { label: string; children: ReactNode; scroll?: boolean }) {
  const fade = useScrollFade();
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span className="text-body-medium text-text-primary">{label}</span>
      <div className="relative overflow-hidden rounded-xl border border-border-button-default bg-background-primary-default">
        <div
          onScroll={scroll ? fade.onScroll : undefined}
          className={cx("flex flex-col gap-2 p-3", scroll && "max-h-40 overflow-y-auto overscroll-contain")}
        >
          {children}
        </div>
        {scroll && <ScrollFade progress={fade.progress} />}
      </div>
    </div>
  );
}

function SearchFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  // Every filter change refetches, so the search waits for a pause in typing.
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (value === "") setDraft("");
  }, [value]);

  useEffect(() => {
    if (draft === value) return;
    const timer = setTimeout(() => onChange(draft), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  return (
    <SearchField label="Search" shape="rounded" placeholder="Search descriptions..." value={draft} onChange={setDraft} />
  );
}

const AuditLogRow = memo(function AuditLogRow({ log }: { log: AdminLogEntry }) {
  return (
    <TableRow id={log.id}>
      <TableCell>
        <span className="whitespace-nowrap text-body-2-regular text-text-secondary">{formatDate(log.createdAt)}</span>
      </TableCell>
      <TableCell>
        <span className="text-body-medium text-text-primary">{log.adminUsername}</span>
      </TableCell>
      <TableCell>
        <Chip variant="caption" color={ACTION_COLORS[log.action] ?? "neutral"}>
          {log.action}
        </Chip>
      </TableCell>
      <TableCell>
        <div className="flex flex-col">
          <span className="text-body-medium text-text-primary">{titleCase(log.entityType)}</span>
          {log.entityId && <span className="font-mono text-caption-1-regular text-text-tertiary">{log.entityId}</span>}
        </div>
      </TableCell>
      <TableCell>
        <div className="max-w-md truncate text-body-regular text-text-secondary" title={log.description}>
          {log.description}
        </div>
      </TableCell>
      <TableCell>
        <Chip variant="caption" color={SEVERITY_COLORS[log.severity] ?? "neutral"}>
          {log.severity}
        </Chip>
      </TableCell>
      <TableCell>
        <span dir="ltr" className="font-mono text-body-2-regular text-text-tertiary">
          {log.ipAddress || "N/A"}
        </span>
      </TableCell>
    </TableRow>
  );
});

export default function AuditLogsTab({ isLoading: parentLoading }: AuditLogsTabProps) {
  const [logs, setLogs] = useState<AdminLogEntry[]>([]);
  const [statistics, setStatistics] = useState<AuditLogStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<AuditLogFilters>(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  const loadAuditLogs = async (resetPage = false, targetPage?: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const currentPage = resetPage ? 1 : (targetPage ?? page);
      const params = new URLSearchParams();

      if (filters.actions.length > 0) params.set("actions", filters.actions.join(","));
      if (filters.entityTypes.length > 0) params.set("entityTypes", filters.entityTypes.join(","));
      if (filters.severities.length > 0) params.set("severities", filters.severities.join(","));
      if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
      if (filters.dateTo) params.set("dateTo", filters.dateTo);
      if (filters.search) params.set("search", filters.search);
      if (filters.adminUserId) params.set("adminUserId", filters.adminUserId);

      params.set("page", currentPage.toString());
      params.set("limit", "50");

      const response = await fetch("/api/admin/audit-logs?" + params.toString());
      const data = await response.json();

      if (data.success) {
        setLogs(data.logs);
        setTotalPages(data.pagination.totalPages);
        if (resetPage) setPage(1);
      } else {
        setError(data.error || "Failed to load audit logs");
      }
    } catch (err) {
      console.error("Error loading audit logs:", err);
      setError("Failed to load audit logs");
    } finally {
      setIsLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const response = await fetch("/api/admin/audit-logs/stats?days=30");
      const data = await response.json();

      if (data.success) {
        setStatistics(data.statistics);
      }
    } catch (err) {
      console.error("Error loading audit statistics:", err);
    }
  };

  useEffect(() => {
    loadAuditLogs(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    loadStatistics();
  }, []);

  const handleTextFilter = (name: "search" | "dateFrom" | "dateTo", value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleMultiSelectChange = (name: "actions" | "entityTypes" | "severities", value: string, checked: boolean) => {
    setFilters((prev) => {
      const currentValues = prev[name];
      const nextValues = checked ? currentValues.concat(value) : currentValues.filter((v) => v !== value);
      return { ...prev, [name]: nextValues };
    });
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
  };

  const stats = useMemo<Stat[] | null>(() => {
    if (!statistics) return null;
    const period = `${statistics.period?.days ?? 30}d`;
    return [
      { icon: RiFileList3Line, label: "Total", value: statistics.totalLogs.toLocaleString(), delta: period, deltaColor: "neutral" },
      { icon: RiAddLine, label: "Creates", value: String(statistics.logsByAction.create || 0), delta: period, deltaColor: "lime" },
      { icon: RiDeleteBinLine, label: "Deletes", value: String(statistics.logsByAction.delete || 0), delta: period, deltaColor: "rose" },
      {
        icon: RiAlertLine,
        label: "Critical",
        value: String((statistics.logsBySeverity.high || 0) + (statistics.logsBySeverity.critical || 0)),
        delta: "High+",
        deltaColor: "rose",
      },
    ];
  }, [statistics]);

  const activeFilterCount =
    filters.actions.length +
    filters.entityTypes.length +
    filters.severities.length +
    (filters.dateFrom ? 1 : 0) +
    (filters.dateTo ? 1 : 0) +
    (filters.search ? 1 : 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-semibold text-text-primary">Audit Logs</h1>
          <p className="text-body-regular text-text-secondary">Track all administrative actions and system changes</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiFilter3Line}
            aria-expanded={showFilters}
            aria-controls="audit-log-filters"
            onClick={() => setShowFilters(!showFilters)}
          >
            {activeFilterCount > 0 ? `Filters (${activeFilterCount})` : "Filters"}
          </Button>
          <Button variant="primary" size="small" leadingIcon={RiRefreshLine} disabled={isLoading} onClick={() => loadAuditLogs(true)}>
            Refresh
          </Button>
        </div>
      </div>

      {stats && <StatCards stats={stats} />}

      {showFilters && (
        <section
          id="audit-log-filters"
          aria-label="Audit log filters"
          className="flex flex-col gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-4 md:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-title-3-semibold text-text-primary">Filters</h3>
            <Button size="small" variant="secondary" onClick={clearFilters}>
              Clear all
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            <SearchFilter value={filters.search} onChange={(v) => handleTextFilter("search", v)} />
            <div className="flex flex-col gap-1">
              <span className="text-body-medium text-text-primary">From Date</span>
              <DatePicker
                aria-label="From date"
                value={datePart(filters.dateFrom)}
                onChange={(d) => handleTextFilter("dateFrom", d ? d.toString() + "T00:00" : "")}
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-body-medium text-text-primary">To Date</span>
              <DatePicker
                aria-label="To date"
                value={datePart(filters.dateTo)}
                onChange={(d) => handleTextFilter("dateTo", d ? d.toString() + "T23:59" : "")}
              />
            </div>

            <FilterGroup label="Actions" scroll>
              {ACTION_OPTIONS.map((action) => (
                <Checkbox
                  key={action}
                  isSelected={filters.actions.includes(action)}
                  onChange={(selected) => handleMultiSelectChange("actions", action, selected)}
                >
                  {titleCase(action)}
                </Checkbox>
              ))}
            </FilterGroup>

            <FilterGroup label="Entity Types" scroll>
              {ENTITY_TYPE_OPTIONS.map((type) => (
                <Checkbox
                  key={type}
                  isSelected={filters.entityTypes.includes(type)}
                  onChange={(selected) => handleMultiSelectChange("entityTypes", type, selected)}
                >
                  {titleCase(type)}
                </Checkbox>
              ))}
            </FilterGroup>

            <FilterGroup label="Severity">
              {SEVERITY_OPTIONS.map((severity) => (
                <Checkbox
                  key={severity}
                  isSelected={filters.severities.includes(severity)}
                  onChange={(selected) => handleMultiSelectChange("severities", severity, selected)}
                >
                  {titleCase(severity)}
                </Checkbox>
              ))}
            </FilterGroup>
          </div>
        </section>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-border-error-default bg-background-tertiary-error p-4" role="alert">
          <RiErrorWarningLine aria-hidden className="size-5 shrink-0 text-foreground-icon-error" />
          <p className="text-body-medium text-text-error-primary">{error}</p>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
        {isLoading ? (
          <div aria-busy="true" aria-label="Loading audit logs" className="flex flex-col">
            {SKELETON_ROWS.map((row) => (
              <div key={row} className="flex items-center gap-6 border-b border-border-table px-4 py-3 last:border-b-0">
                <Skeleton shape="text" className="h-3.5 w-36" />
                <Skeleton shape="text" className="h-3.5 w-24" />
                <Skeleton className="h-6 w-16 rounded-md" />
                <Skeleton shape="text" className="h-3.5 w-24" />
                <Skeleton shape="text" className="h-3.5 flex-1" />
                <Skeleton className="h-6 w-16 rounded-md" />
              </div>
            ))}
          </div>
        ) : (
          <Table aria-label="Audit logs" size="sm" className="min-w-[960px]">
            <TableHeader>
              <TableColumn isRowHeader>Timestamp</TableColumn>
              <TableColumn>Admin</TableColumn>
              <TableColumn>Action</TableColumn>
              <TableColumn>Entity</TableColumn>
              <TableColumn>Description</TableColumn>
              <TableColumn>Severity</TableColumn>
              <TableColumn>IP Address</TableColumn>
            </TableHeader>
            <TableBody
              renderEmptyState={() => (
                <div className="flex flex-col items-center gap-1 px-6 py-12 text-center">
                  <RiFileList3Line aria-hidden className="mb-2 size-8 text-foreground-icon-tertiary" />
                  <p className="text-body-regular text-text-secondary">No audit logs found matching your criteria.</p>
                </div>
              )}
            >
              {logs.map((log) => (
                <AuditLogRow key={log.id} log={log} />
              ))}
            </TableBody>
          </Table>
        )}

        {totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-separator-border px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
            <p className="shrink-0 text-body-regular text-text-secondary">
              Page <span className="text-body-medium text-text-primary">{page}</span> of{" "}
              <span className="text-body-medium text-text-primary">{totalPages}</span>
            </p>
            <Pagination
              page={page}
              totalPages={totalPages}
              className="md:max-w-md"
              onChange={(nextPage: number) => {
                setPage(nextPage);
                loadAuditLogs(false, nextPage);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
