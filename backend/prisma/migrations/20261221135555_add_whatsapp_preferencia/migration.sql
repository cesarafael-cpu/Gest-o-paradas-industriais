-- AlterTable
ALTER TABLE "preferencias_notificacao" ADD COLUMN     "notificar_whatsapp" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "telefone_whatsapp" TEXT;
