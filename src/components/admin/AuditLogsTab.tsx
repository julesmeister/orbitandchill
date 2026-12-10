/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import type { CalendarDate } from "@internationalized/date";
import { parseDate } from "@internationalized/date";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { RiAddLine, RiAlertLine, RiDeleteBinLine, RiFileList3Line, RiFilter3Line, RiRefreshLine, RiErrorWarningLine } from "@remixicon/react";
import { AdminLogEntry } from "@/db/services/adminAuditService";
import LoadingSpinner from "../reusable/LoadingSpinner";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Pagination } from "@/components/base/pagination/pagination";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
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

function datePart(value: string): CalendarDate | null {
  if (!value) return null;
  try {
    return parseDate(value.slice(0, 10));
  } catch {
    return null;
  }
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

function titleCase(value: string): string {
  const text = value.split("_").join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function StatChip({ label, value, color, icon }: { label: string; value: ReactNode; color: string; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border-button-default bg-background-primary-default px-3 py-1.5 shadow-xs">
      <span className="flex size-6 items-center justify-center rounded-lg text-text-primary" style={{ backgroundColor: color }}>
        {icon}
      </span>
      <span className="text-caption-1-regular text-text-secondary">{label}</span>
      <span className="text-body-semibold text-text-primary">{value}</span>
    </div>
  );
}

function FilterGroup({ label, children, scroll }: { label: string; children: ReactNode; scroll?: boolean }) {
  return (
    <div>
      <span className="mb-2 block text-body-medium text-text-primary">{label}</span>
      <div className={cx("flex flex-col gap-2 rounded-xl border border-border-button-default p-3", scroll && "max-h-40 overflow-y-auto")}>{children}</div>
    </div>
  );
}

export default function AuditLogsTab({ isLoading: parentLoading }: AuditLogsTabProps) {
  const [logs, setLogs] = useState<AdminLogEntry[]>([]);
  const [statistics, setStatistics] = useState<AuditLogStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<AuditLogFilters>(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  const actionOptions = ["create", "update", "delete", "login", "logout", "view", "export", "import", "seed", "migrate", "configure"];
  const entityTypeOptions = ["user", "discussion", "reply", "chart", "event", "category", "tag", "premium_feature", "admin_setting", "analytics", "system"];
  const severityOptions = ["low", "medium", "high", "critical"];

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
  }, [filters]);

  useEffect(() => {
    loadStatistics();
  }, []);

  const handleTextFilter = (name: "search" | "dateFrom" | "dateTo", value: string) => {
    setFilters((prev) => {
      const next = { ...prev };
      next[name] = value;
      return next;
    });
  };

  const handleMultiSelectChange = (name: "actions" | "entityTypes" | "severities", value: string, checked: boolean) => {
    setFilters((prev) => {
      const currentValues = prev[name];
      const nextValues = checked ? currentValues.concat(value) : currentValues.filter((v) => v !== value);
      const next = { ...prev };
      next[name] = nextValues;
      return next;
    });
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
  };

  const formatDate = (date: Date | string | null | undefined) => {
    try {
      if (!date) {
        return "N/A";
      }
      const dateObj = typeof date === "string" ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        return "Invalid Date";
      }
      return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(dateObj);
    } catch (err) {
      console.error("Date formatting error:", err, "Date value:", date);
      return "Invalid Date";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "bg-[var(--color-brand-green)] text-state-success-text";
      case "medium":
      case "high":
        return "bg-[var(--color-brand-yellow)] text-text-primary";
      case "critical":
        return "bg-background-tertiary-error text-text-error-primary";
      default:
        return "bg-background-secondary-default text-text-primary";
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "create":
        return "bg-[var(--color-brand-green)] text-state-success-text";
      case "update":
        return "bg-accent-50 text-accent-700";
      case "delete":
        return "bg-background-tertiary-error text-text-error-primary";
      case "login":
      case "logout":
        return "bg-[var(--color-brand-lavender)] text-text-primary";
      default:
        return "bg-background-secondary-default text-text-primary";
    }
  };

  const rows = isLoading ? [] : logs;

  return (
    <div className="bg-background-primary-default">
      <section className="px-6 py-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-title-1-semibold text-text-primary">Audit Logs</h1>
              <p className="mt-0.5 text-body-regular text-text-secondary">Track all administrative actions and system changes</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" leadingIcon={RiFilter3Line} onClick={() => setShowFilters(!showFilters)}>
                Filters
              </Button>
              <Button variant="primary" leadingIcon={RiRefreshLine} disabled={isLoading} onClick={() => loadAuditLogs(true)}>
                Refresh
              </Button>
            </div>
          </div>

          {statistics && (
            <div className="flex flex-wrap gap-3">
              <StatChip label="Total" value={statistics.totalLogs.toLocaleString()} color="var(--color-brand-sky)" icon={<RiFileList3Line aria-hidden="true" className="size-4" />} />
              <StatChip label="Creates" value={statistics.logsByAction.create || 0} color="var(--color-brand-green)" icon={<RiAddLine aria-hidden="true" className="size-4" />} />
              <StatChip label="Deletes" value={statistics.logsByAction.delete || 0} color="var(--color-brand-pink)" icon={<RiDeleteBinLine aria-hidden="true" className="size-4" />} />
              <StatChip
                label="Critical"
                value={(statistics.logsBySeverity.high || 0) + (statistics.logsBySeverity.critical || 0)}
                color="var(--color-brand-yellow)"
                icon={<RiAlertLine aria-hidden="true" className="size-4" />}
              />
            </div>
          )}
        </div>
      </section>

      {showFilters && (
        <section className="px-6 py-4">
          <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-6 shadow-xs">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-title-3-semibold text-text-primary">Filters</h3>
              <Button size="small" variant="secondary" onClick={clearFilters}>
                Clear all
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <span className="mb-2 block text-body-medium text-text-primary">Search</span>
                <Input aria-label="Search descriptions" placeholder="Search descriptions..." value={filters.search} onChange={(v: string) => handleTextFilter("search", v)} />
              </div>
              <div>
                <span className="mb-2 block text-body-medium text-text-primary">From Date</span>
                <DatePicker aria-label="From date" value={datePart(filters.dateFrom)} onChange={(d) => handleTextFilter("dateFrom", d ? d.toString() + "T00:00" : "")} />
              </div>
              <div>
                <span className="mb-2 block text-body-medium text-text-primary">To Date</span>
                <DatePicker aria-label="To date" value={datePart(filters.dateTo)} onChange={(d) => handleTextFilter("dateTo", d ? d.toString() + "T23:59" : "")} />
              </div>

              <FilterGroup label="Actions" scroll>
                {actionOptions.map((action) => (
                  <Checkbox key={action} isSelected={filters.actions.includes(action)} onChange={(selected: boolean) => handleMultiSelectChange("actions", action, selected)}>
                    {titleCase(action)}
                  </Checkbox>
                ))}
              </FilterGroup>

              <FilterGroup label="Entity Types" scroll>
                {entityTypeOptions.map((type) => (
                  <Checkbox key={type} isSelected={filters.entityTypes.includes(type)} onChange={(selected: boolean) => handleMultiSelectChange("entityTypes", type, selected)}>
                    {titleCase(type)}
                  </Checkbox>
                ))}
              </FilterGroup>

              <FilterGroup label="Severity">
                {severityOptions.map((severity) => (
                  <Checkbox key={severity} isSelected={filters.severities.includes(severity)} onChange={(selected: boolean) => handleMultiSelectChange("severities", severity, selected)}>
                    {titleCase(severity)}
                  </Checkbox>
                ))}
              </FilterGroup>
            </div>
          </div>
        </section>
      )}

      {error && (
        <section className="px-6 py-2">
          <div className="flex items-center gap-3 rounded-2xl border border-border-error-default bg-background-tertiary-error p-4" role="alert">
            <RiErrorWarningLine aria-hidden="true" className="size-5 shrink-0 text-text-error-primary" />
            <p className="text-body-medium text-text-primary">{error}</p>
          </div>
        </section>
      )}

      <section className="px-6 py-4">
        <div className="overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs">
          <Table aria-label="Audit logs" size="sm">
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
                <div className="px-6 py-12 text-center text-body-regular text-text-secondary">
                  {isLoading ? (
                    <LoadingSpinner variant="dots" size="sm" centered={true} screenCentered={false} />
                  ) : (
                    "No audit logs found matching your criteria."
                  )}
                </div>
              )}
            >
              {rows.map((log) => (
                <TableRow key={log.id} id={log.id}>
                  <TableCell>{formatDate(log.createdAt)}</TableCell>
                  <TableCell>{log.adminUsername}</TableCell>
                  <TableCell>
                    <span className={cx("inline-flex items-center rounded-full px-2.5 py-0.5 text-caption-1-medium", getActionColor(log.action))}>{log.action}</span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="text-body-medium text-text-primary">{titleCase(log.entityType)}</div>
                      {log.entityId && <div className="font-mono text-caption-1-regular text-text-tertiary">{log.entityId}</div>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-md truncate" title={log.description}>
                      {log.description}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={cx("inline-flex items-center rounded-full px-2.5 py-0.5 text-caption-1-medium", getSeverityColor(log.severity))}>{log.severity}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-body-2-regular text-text-tertiary">{log.ipAddress || "N/A"}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-separator-border px-6 py-4">
              <p className="text-body-regular text-text-secondary">
                Page <span className="text-body-medium text-text-primary">{page}</span> of{" "}
                <span className="text-body-medium text-text-primary">{totalPages}</span>
              </p>
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={(nextPage: number) => {
                  setPage(nextPage);
                  loadAuditLogs(false, nextPage);
                }}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
