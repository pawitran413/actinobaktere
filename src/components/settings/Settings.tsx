import { BackupCard } from "./BackupCard";
import { ExportCard } from "./ExportCard";
import { SecretCodeCard } from "./SecretCodeCard";
import { ServicesCard } from "./ServicesCard";

export function Settings() {
  return (
    <>
      <h1 style={{ marginBottom: 12 }}>Settings</h1>
      <div className="grid g2">
        <ServicesCard />
        <BackupCard />
        <ExportCard />
        <SecretCodeCard />
      </div>
    </>
  );
}
