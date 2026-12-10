/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Pagination } from "@/components/base/pagination/pagination";
import { Table, TableBody, TableColumn, TableHeader } from "@/components/base/table/table";
import StatusToast from "@/components/reusable/StatusToast";
import { useUserActions } from "@/hooks/useUserActions";
import { useUserEdit } from "@/hooks/useUserEdit";
import { useUsersData } from "@/hooks/useUsersData";
import { useUsersFilters } from "@/hooks/useUsersFilters";
import UserActivityModal from "./modals/UserActivityModal";
import UserDeletionModal from "./modals/UserDeletionModal";
import UserEditModal from "./modals/UserEditModal";
import BulkActions from "./users/BulkActions";
import type { AdminUserData } from "./users/types";
import UserRow from "./users/UserRow";
import UsersEmptyState from "./users/UsersEmptyState";
import UsersFilters from "./users/UsersFilters";
import UsersHeader from "./users/UsersHeader";
import UsersLoading, { UserRowsSkeleton } from "./users/UsersLoading";

interface UserAnalytics {
  id: string;
  name: string;
  email: string;
  joinDate: string;
  lastActive: string;
  chartsGenerated: number;
  forumPosts: number;
  isAnonymous: boolean;
}

interface UsersTabProps {
  userAnalytics?: UserAnalytics[];
  isLoading?: boolean;
}

export default function UsersTab({ userAnalytics, isLoading: propsLoading }: UsersTabProps) {
  const { users, isLoading, useApiData, fetchUsers } = useUsersData(userAnalytics, propsLoading);

  const {
    userFilter,
    setUserFilter,
    timeFilter,
    setTimeFilter,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    getFilteredUsers,
    getActivityLevel,
  } = useUsersFilters();

  const {
    selectedUsers,
    isActionLoading,
    deletionModalUser,
    setDeletionModalUser,
    isDeletionLoading,
    handleUserDeletion,
    handleBulkAction,
    toggleUserSelection,
    selectAllUsers,
    clearSelection,
    toast: actionsToast,
    hideToast: hideActionsToast,
  } = useUserActions();

  const {
    editingUser,
    setEditingUser,
    editFormData,
    setEditFormData,
    isEditLoading,
    activityTimelineUserId,
    setActivityTimelineUserId,
    handleUserEdit,
    handleEditUser,
    toast,
    hideToast,
  } = useUserEdit();

  // The hooks recreate their handlers every render; stable wrappers let memoised rows skip re-rendering.
  const latest = useRef({ toggleUserSelection, handleEditUser });
  useLayoutEffect(() => {
    latest.current = { toggleUserSelection, handleEditUser };
  });
  const onToggleSelection = useCallback((userId: string) => latest.current.toggleUserSelection(userId), []);
  const onEditUser = useCallback((user: AdminUserData) => latest.current.handleEditUser(user), []);

  useEffect(() => {
    if (useApiData) {
      fetchUsers(currentPage, itemsPerPage, searchQuery, userFilter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itemsPerPage, searchQuery, userFilter, useApiData]);

  // Only the first load replaces the whole tab; later fetches keep filters (and search focus) mounted.
  const [hasLoaded, setHasLoaded] = useState(false);
  useEffect(() => {
    if (!isLoading) setHasLoaded(true);
  }, [isLoading]);

  const filteredUsers = useMemo(
    () => getFilteredUsers(users, useApiData),
    // getFilteredUsers closes over the filter state listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [users, useApiData, userFilter, searchQuery],
  );
  const displayUsers = useMemo(
    () => (useApiData ? users : filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)),
    [useApiData, users, filteredUsers, currentPage, itemsPerPage],
  );
  const selectedSet = useMemo(() => new Set(selectedUsers), [selectedUsers]);

  if (isLoading && !hasLoaded) {
    return <UsersLoading />;
  }

  const fetchUsersCallback = () => fetchUsers(currentPage, itemsPerPage, searchQuery, userFilter);
  const totalItems = useApiData ? users.length : filteredUsers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex flex-col gap-6">
      <UserActivityModal userId={activityTimelineUserId} onClose={() => setActivityTimelineUserId(null)} />

      <UserDeletionModal
        user={deletionModalUser}
        isLoading={isDeletionLoading}
        onDelete={(userId, deletionType) => handleUserDeletion(userId, deletionType, fetchUsersCallback)}
        onClose={() => setDeletionModalUser(null)}
      />

      <UserEditModal
        user={editingUser}
        formData={editFormData}
        isLoading={isEditLoading}
        onFormChange={(data) => setEditFormData((prev) => ({ ...prev, ...data }))}
        onSave={() => handleUserEdit(fetchUsersCallback)}
        onClose={() => setEditingUser(null)}
      />

      <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
        <UsersHeader
          selectedUsers={selectedUsers}
          displayUsers={displayUsers}
          onSelectAll={() => selectAllUsers(displayUsers)}
          onClearSelection={clearSelection}
        />

        <UsersFilters
          itemsPerPage={itemsPerPage}
          userFilter={userFilter}
          timeFilter={timeFilter}
          searchQuery={searchQuery}
          onItemsPerPageChange={setItemsPerPage}
          onUserFilterChange={setUserFilter}
          onTimeFilterChange={setTimeFilter}
          onSearchChange={setSearchQuery}
          onPageReset={() => setCurrentPage(1)}
        />

        {useApiData && (
          <BulkActions
            selectedCount={selectedUsers.length}
            isLoading={isActionLoading}
            onDeactivate={() => handleBulkAction("deactivateUsers", fetchUsersCallback)}
            onDelete={() => handleBulkAction("deleteUsers", fetchUsersCallback)}
            onClear={clearSelection}
          />
        )}

        {isLoading ? (
          <div aria-busy="true" aria-label="Loading users">
            <UserRowsSkeleton rows={Math.min(itemsPerPage, 6)} />
          </div>
        ) : (
          <Table aria-label="Users" size="sm" className="min-w-[760px]">
            <TableHeader>
              <TableColumn isRowHeader>User</TableColumn>
              <TableColumn>Activity</TableColumn>
              <TableColumn>Charts</TableColumn>
              <TableColumn>Posts</TableColumn>
              <TableColumn>
                <span className="block text-end">Actions</span>
              </TableColumn>
            </TableHeader>
            <TableBody renderEmptyState={() => <UsersEmptyState />}>
              {displayUsers.map((user, index) => (
                <UserRow
                  key={user.id}
                  user={user}
                  index={index}
                  isSelected={selectedSet.has(user.id)}
                  useApiData={useApiData}
                  activity={getActivityLevel(user.chartCount, user.discussionCount)}
                  onToggleSelection={onToggleSelection}
                  onViewActivity={setActivityTimelineUserId}
                  onEditUser={onEditUser}
                  onDeleteUser={setDeletionModalUser}
                />
              ))}
            </TableBody>
          </Table>
        )}

        {totalItems > 0 && (
          <div className="flex flex-col gap-3 border-t border-separator-border px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
            <p className="shrink-0 text-body-regular text-text-secondary">
              Showing <span className="text-body-medium text-text-primary">{startIndex + 1}</span>–
              <span className="text-body-medium text-text-primary">{endIndex}</span> of{" "}
              <span className="text-body-medium text-text-primary">{totalItems}</span> users
            </p>
            <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} className="md:max-w-md" />
          </div>
        )}
      </div>

      <StatusToast
        title={toast.title}
        message={toast.message}
        status={toast.status}
        isVisible={toast.isVisible}
        onHide={hideToast}
        duration={toast.status === "loading" ? 0 : 3000}
      />

      <StatusToast
        title={actionsToast.title}
        message={actionsToast.message}
        status={actionsToast.status}
        isVisible={actionsToast.isVisible}
        onHide={hideActionsToast}
        duration={actionsToast.status === "loading" ? 0 : 3000}
      />
    </div>
  );
}
