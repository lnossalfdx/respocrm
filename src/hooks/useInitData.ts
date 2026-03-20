import { useEffect } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { useProjectsStore } from '../store/projectsStore';
import { useFinancialStore } from '../store/financialStore';
import { useAppointmentsStore } from '../store/appointmentsStore';
import { useActivitiesStore } from '../store/activitiesStore';
import { useProfilesStore } from '../store/profilesStore';

export function useInitData() {
  const fetchLeads = useLeadsStore((s) => s.fetchLeads);
  const subscribeLeads = useLeadsStore((s) => s.subscribeRealtime);
  const fetchProjects = useProjectsStore((s) => s.fetchProjects);
  const subscribeProjects = useProjectsStore((s) => s.subscribeRealtime);
  const fetchRecords = useFinancialStore((s) => s.fetchRecords);
  const subscribeFinancial = useFinancialStore((s) => s.subscribeRealtime);
  const fetchAppointments = useAppointmentsStore((s) => s.fetchAppointments);
  const subscribeAppointments = useAppointmentsStore((s) => s.subscribeRealtime);
  const fetchActivities = useActivitiesStore((s) => s.fetchActivities);
  const subscribeActivities = useActivitiesStore((s) => s.subscribeRealtime);
  const fetchProfiles = useProfilesStore((s) => s.fetchProfiles);

  useEffect(() => {
    // Fetch all data
    fetchLeads();
    fetchProjects();
    fetchRecords();
    fetchAppointments();
    fetchActivities();
    fetchProfiles();

    // Subscribe to real-time
    const unsubs = [
      subscribeLeads(),
      subscribeProjects(),
      subscribeFinancial(),
      subscribeAppointments(),
      subscribeActivities(),
    ];

    return () => unsubs.forEach((unsub) => unsub());
  }, []);
}
