import { localCmsRepository } from "./localRepository";

export type CmsRepository = typeof localCmsRepository;

export function getDatabaseConfigStatus() {
  const driver = process.env.DB_DRIVER === "mysql" ? "mysql" : "local";
  return {
    activeDriver: driver,
    localFilePath: "data/sdgs-cms.json",
    mysqlSchemaPath: "src/server/db/schema.sql",
    mysqlConfig: {
      host: process.env.MYSQL_HOST || "127.0.0.1",
      port: Number(process.env.MYSQL_PORT || "3306"),
      database: process.env.MYSQL_DATABASE || "sdgs_itpln",
      user: process.env.MYSQL_USER || "root",
      hasPassword: Boolean(process.env.MYSQL_PASSWORD),
    },
  };
}

// Local storage is active by default; swap in a MySQL repository implementing CmsRepository when DB_DRIVER=mysql.
export function getCmsRepository(): CmsRepository {
  return localCmsRepository;
}
