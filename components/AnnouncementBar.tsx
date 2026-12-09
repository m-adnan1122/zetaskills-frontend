import { CAMPUS_ADDRESS, WHATSAPP_DISPLAY } from "@/lib/contact";

function registrationOpenThrough() {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date());
}

function Announcement({ openThrough }: { openThrough: string }) {
  return <span className="announcement-message"><strong>Registrations are open till {openThrough}</strong><span className="announcement-separator" aria-hidden="true" /><strong>Up to 50% discount</strong><span className="announcement-separator" aria-hidden="true" />Contact ZetaSkills Training Team at<b>{WHATSAPP_DISPLAY}</b><span className="announcement-separator" aria-hidden="true" />Visit us: {CAMPUS_ADDRESS}</span>;
}

export function AnnouncementBar() {
  const openThrough = registrationOpenThrough();
  const aria = `Registrations are open till ${openThrough}. Up to 50% discount. Contact: ${WHATSAPP_DISPLAY}. Visit us: ${CAMPUS_ADDRESS}.`;
  return <div className="announcement-bar" aria-label={aria}><div className="announcement-track"><div className="announcement-copy" aria-hidden="true"><Announcement openThrough={openThrough} /></div><div className="announcement-copy" aria-hidden="true"><Announcement openThrough={openThrough} /></div></div></div>;
}
