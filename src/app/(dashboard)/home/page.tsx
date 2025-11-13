import Grid from '@mui/material/Grid2';
import Typography from '@mui/material/Typography';

// Component Imports
import RoleGuard from "@/components/RoleGuard";
import ProtectedAdminStats from "@/components/widgets/AdminStatsCard";
import UnreadNotificationsCard from "@/components/widgets/UnreadNotificationsCard";
import ProtectedNotificationStats from '@/components/widgets/NotificationStatsCard';
import QuickAccessCard from '@/components/widgets/QuickAccessCard';
import NotificationHistory from '@/components/widgets/NotificationHistory';
import FinanceSummaryWidget from '@/components/widgets/FinanceSummaryWidget';

export default function Page() {
  return (
    <Grid container columns={12} spacing={6} className='p-6'>

      {/* 1. Unread Noti (Full width, for everyone) */}
      <Grid size={12}>
        <UnreadNotificationsCard />
      </Grid>


      {/* 2. Welcome Text (Full width, for everyone) */}
      <Grid size={12}>
        <Typography variant="h4" className="mb-4">
          Home page!
        </Typography>
        {/* ✍️ [แก้ไข] ย้าย Guard มาไว้ข้างใน Grid */}
        <RoleGuard allowedRoles={['Admin']}>
          <Typography className='mt-2 text-green-600'>
            Hello Your are an Admin. (Your privileges are active.)
          </Typography>
        </RoleGuard>
      </Grid>

      <Grid size={12}>
        <FinanceSummaryWidget />
      </Grid>

      {/* 3. Quick Access 1 (Guarded) */}
      <Grid size={{ xs: 12, md: 6 }}>
        {/* ✍️ [แก้ไข] ย้าย Guard มาไว้ข้างใน Grid */}
        <RoleGuard allowedRoles={['Admin']}>
          <QuickAccessCard
            title="User Management"
            description="Edit user roles, names, and permissions."
            icon="bx-group"
            href="/admin/user-management"
            color="primary"
          />
        </RoleGuard>
      </Grid>


      {/* 4. Quick Access 2 (Guarded) */}
      <Grid size={{ xs: 12, md: 6 }}>
        {/* ✍️ [แก้ไข] ย้าย Guard มาไว้ข้างใน Grid */}
        <RoleGuard allowedRoles={['Admin']}>
          <QuickAccessCard
            title="Create Notification"
            description="Send global alerts to specific users."
            icon="bx-bell-plus"
            href="/admin/notifications"
            color="info"
          />
        </RoleGuard>
      </Grid>

      {/* 5. Admin Stats (Guarded) */}
      <Grid size={{ xs: 12, md: 6, lg: 4 }}>
        {/* ✍️ [แก้ไข] ย้าย Guard มาไว้ข้างใน Grid */}
        <RoleGuard allowedRoles={['Admin']}>
          <ProtectedAdminStats />
        </RoleGuard>
      </Grid>

      {/* 6. Noti Stats (Guarded) */}
      <Grid size={{ xs: 12, md: 6, lg: 8 }}>
        {/* ✍️ [แก้ไข] ย้าย Guard มาไว้ข้างใน Grid */}
        <RoleGuard allowedRoles={['Admin']}>
          <ProtectedNotificationStats />
        </RoleGuard>
      </Grid>

      {/* 7. History Table (Guarded) */}
      <Grid size={12}>
        {/* ✍️ [แก้ไข] ย้าย Guard มาไว้ข้างใน Grid */}
        <RoleGuard allowedRoles={['Admin']}>
          <NotificationHistory />
        </RoleGuard>
      </Grid>



    </Grid>
  );
}
