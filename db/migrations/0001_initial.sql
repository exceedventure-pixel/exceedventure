-- The CRM and client portal, plus the two website tables they edit.
-- A database that already has these tables is checked against this file and
-- left as it is; see db/migrate.mjs.

CREATE TYPE "enum_client_accounts_approval_status" AS ENUM ('pending', 'active', 'paused', 'rejected');
CREATE TYPE "enum_client_accounts_provider" AS ENUM ('password', 'google');
CREATE TYPE "enum_clients_status" AS ENUM ('lead', 'proposal', 'active', 'onHold', 'former');
CREATE TYPE "enum_conversations_folder" AS ENUM ('inbox', 'archived', 'trash');
CREATE TYPE "enum_conversations_mailbox" AS ENUM ('support', 'sales', 'info', 'billing', 'contact', 'other');
CREATE TYPE "enum_crm_accounts_provider" AS ENUM ('password', 'google');
CREATE TYPE "enum_crm_accounts_role" AS ENUM ('admin', 'manager', 'member');
CREATE TYPE "enum_enquiries_kind" AS ENUM ('contact', 'message', 'pricing', 'quote', 'callback', 'other');
CREATE TYPE "enum_enquiries_status" AS ENUM ('new', 'inProgress', 'responded', 'won', 'closed', 'spam');
CREATE TYPE "enum_invoices_status" AS ENUM ('draft', 'sent', 'paid', 'overdue', 'void');
CREATE TYPE "enum_messages_author_type" AS ENUM ('staff', 'client');
CREATE TYPE "enum_messages_direction" AS ENUM ('inbound', 'outbound');
CREATE TYPE "enum_notifications_recipient_type" AS ENUM ('staff', 'client');
CREATE TYPE "enum_notifications_type" AS ENUM ('general', 'projectRequested', 'projectApproved', 'projectDeclined', 'projectCreated', 'projectStatusChanged', 'taskAdded', 'taskUpdated', 'invoiceIssued', 'invoiceUpdated', 'paymentRecorded', 'accessRequested', 'accessApproved', 'accessRejected', 'deletionRequested', 'messageReceived', 'resourceShared');
CREATE TYPE "enum_payments_method" AS ENUM ('bankTransfer', 'card', 'cash', 'other');
CREATE TYPE "enum_project_requests_status" AS ENUM ('new', 'review', 'accepted', 'declined');
CREATE TYPE "enum_projects_status" AS ENUM ('pendingApproval', 'notStarted', 'planning', 'inProgress', 'review', 'completed', 'onHold', 'cancelled');
CREATE TYPE "enum_resources_kind" AS ENUM ('link', 'file', 'screen', 'doc', 'drive', 'custom');
CREATE TYPE "enum_tasks_priority" AS ENUM ('low', 'normal', 'high');
CREATE TYPE "enum_tasks_status" AS ENUM ('todo', 'inProgress', 'blocked', 'done');

CREATE TABLE "crm_accounts" (
  "id" serial PRIMARY KEY,
  "name" varchar,
  "role" enum_crm_accounts_role NOT NULL DEFAULT 'member',
  "phone" varchar,
  "provider" enum_crm_accounts_provider DEFAULT 'password',
  "provider_account_id" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "email" varchar NOT NULL,
  "reset_password_token" varchar,
  "reset_password_expiration" timestamp(3) with time zone,
  "salt" varchar,
  "hash" varchar,
  "login_attempts" numeric DEFAULT 0,
  "lock_until" timestamp(3) with time zone,
  "is_paused" boolean DEFAULT false,
  "job_title" varchar,
  "is_env_managed" boolean DEFAULT false
);

CREATE TABLE "crm_accounts_sessions" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "id" varchar NOT NULL,
  "created_at" timestamp(3) with time zone,
  "expires_at" timestamp(3) with time zone NOT NULL,
  PRIMARY KEY (id)
);

CREATE TABLE "client_accounts" (
  "id" serial PRIMARY KEY,
  "name" varchar,
  "client_id" integer NOT NULL,
  "approval_status" enum_client_accounts_approval_status NOT NULL DEFAULT 'pending',
  "phone" varchar,
  "provider" enum_client_accounts_provider DEFAULT 'password',
  "provider_account_id" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "email" varchar NOT NULL,
  "reset_password_token" varchar,
  "reset_password_expiration" timestamp(3) with time zone,
  "salt" varchar,
  "hash" varchar,
  "login_attempts" numeric DEFAULT 0,
  "lock_until" timestamp(3) with time zone,
  "job_title" varchar,
  "organization" varchar,
  "whatsapp" varchar,
  "address" varchar,
  "bio" varchar,
  "deletion_requested" boolean DEFAULT false,
  "deletion_requested_at" timestamp(3) with time zone,
  "deletion_reason" varchar
);

CREATE TABLE "client_accounts_sessions" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "id" varchar NOT NULL,
  "created_at" timestamp(3) with time zone,
  "expires_at" timestamp(3) with time zone NOT NULL,
  PRIMARY KEY (id)
);

CREATE TABLE "clients" (
  "id" serial PRIMARY KEY,
  "name" varchar NOT NULL,
  "status" enum_clients_status DEFAULT 'lead',
  "website" varchar,
  "notes" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "email" varchar,
  "phone" varchar,
  "whatsapp" varchar,
  "address" varchar,
  "code" varchar
);

CREATE TABLE "clients_rels" (
  "id" serial PRIMARY KEY,
  "order" integer,
  "parent_id" integer NOT NULL,
  "path" varchar NOT NULL,
  "crm_accounts_id" integer
);

CREATE TABLE "contacts" (
  "id" serial PRIMARY KEY,
  "name" varchar NOT NULL,
  "client_id" integer NOT NULL,
  "email" varchar,
  "phone" varchar,
  "job_title" varchar,
  "is_primary" boolean DEFAULT false,
  "notes" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "projects" (
  "id" serial PRIMARY KEY,
  "name" varchar NOT NULL,
  "client_id" integer NOT NULL,
  "status" enum_projects_status DEFAULT 'notStarted',
  "start_date" timestamp(3) with time zone,
  "due_date" timestamp(3) with time zone,
  "value" numeric,
  "summary" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "code" varchar,
  "scope_of_work" varchar,
  "internal_notes" varchar
);

CREATE TABLE "projects_rels" (
  "id" serial PRIMARY KEY,
  "order" integer,
  "parent_id" integer NOT NULL,
  "path" varchar NOT NULL,
  "crm_accounts_id" integer
);

CREATE TABLE "project_requests" (
  "id" serial PRIMARY KEY,
  "title" varchar NOT NULL,
  "client_id" integer NOT NULL,
  "details" varchar,
  "status" enum_project_requests_status DEFAULT 'new',
  "project_id" integer,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "invoices" (
  "id" serial PRIMARY KEY,
  "number" varchar NOT NULL,
  "client_id" integer NOT NULL,
  "project_id" integer,
  "status" enum_invoices_status DEFAULT 'draft',
  "issue_date" timestamp(3) with time zone,
  "due_date" timestamp(3) with time zone,
  "currency" varchar DEFAULT 'GBP',
  "tax_rate" numeric DEFAULT 0,
  "subtotal" numeric,
  "tax" numeric,
  "total" numeric,
  "notes" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "invoices_line_items" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "id" varchar NOT NULL,
  "description" varchar NOT NULL,
  "quantity" numeric NOT NULL DEFAULT 1,
  "unit_amount" numeric NOT NULL,
  PRIMARY KEY (id)
);

CREATE TABLE "payments" (
  "id" serial PRIMARY KEY,
  "reference" varchar,
  "invoice_id" integer NOT NULL,
  "client_id" integer NOT NULL,
  "amount" numeric NOT NULL,
  "paid_at" timestamp(3) with time zone,
  "method" enum_payments_method DEFAULT 'bankTransfer',
  "notes" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "tasks" (
  "id" serial PRIMARY KEY,
  "title" varchar NOT NULL,
  "project_id" integer NOT NULL,
  "status" enum_tasks_status DEFAULT 'todo',
  "priority" enum_tasks_priority DEFAULT 'normal',
  "assignee_id" integer,
  "due_date" timestamp(3) with time zone,
  "notes" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "progress" numeric
);

CREATE TABLE "conversations" (
  "id" serial PRIMARY KEY,
  "subject" varchar NOT NULL,
  "client_id" integer,
  "contact_name" varchar,
  "contact_email" varchar,
  "mailbox" enum_conversations_mailbox DEFAULT 'support',
  "folder" enum_conversations_folder NOT NULL DEFAULT 'inbox',
  "unread" boolean DEFAULT true,
  "last_message_at" timestamp(3) with time zone,
  "last_message_preview" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "messages" (
  "id" serial PRIMARY KEY,
  "client_id" integer,
  "project_id" integer,
  "body" varchar NOT NULL,
  "author_type" enum_messages_author_type NOT NULL DEFAULT 'client',
  "author_name" varchar,
  "read_by_staff" boolean DEFAULT false,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "conversation_id" integer,
  "direction" enum_messages_direction DEFAULT 'inbound',
  "from_email" varchar,
  "to_email" varchar,
  "external_id" varchar
);

CREATE TABLE "resources" (
  "id" serial PRIMARY KEY,
  "label" varchar NOT NULL,
  "client_id" integer NOT NULL,
  "project_id" integer,
  "kind" enum_resources_kind DEFAULT 'link',
  "url" varchar,
  "notes" varchar,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "section" varchar,
  "caption" varchar,
  "order" numeric DEFAULT 0
);

CREATE TABLE "notifications" (
  "id" serial PRIMARY KEY,
  "recipient_type" enum_notifications_recipient_type NOT NULL,
  "staff_recipient_id" integer,
  "client_recipient_id" integer,
  "type" enum_notifications_type NOT NULL DEFAULT 'general',
  "title" varchar NOT NULL,
  "message" varchar,
  "link" varchar,
  "read" boolean DEFAULT false,
  "meta" jsonb,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "enquiries" (
  "id" serial PRIMARY KEY,
  "kind" enum_enquiries_kind NOT NULL DEFAULT 'contact',
  "status" enum_enquiries_status NOT NULL DEFAULT 'new',
  "name" varchar,
  "email" varchar,
  "phone" varchar,
  "company" varchar,
  "subject" varchar,
  "message" varchar,
  "details" jsonb,
  "source" varchar,
  "assigned_to_id" integer,
  "client_id" integer,
  "internal_notes" varchar,
  "responded_at" timestamp(3) with time zone,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "testimonials" (
  "id" serial PRIMARY KEY,
  "quote" varchar NOT NULL,
  "name" varchar NOT NULL,
  "role" varchar,
  "rating" numeric NOT NULL DEFAULT 5,
  "published" boolean DEFAULT true,
  "sort_order" numeric,
  "updated_at" timestamp(3) with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp(3) with time zone NOT NULL DEFAULT now()
);

CREATE TABLE "site_settings" (
  "id" serial PRIMARY KEY,
  "phone" varchar,
  "whatsapp" varchar,
  "whatsapp_message" varchar,
  "email" varchar,
  "updated_at" timestamp(3) with time zone,
  "created_at" timestamp(3) with time zone
);

ALTER TABLE "crm_accounts_sessions" ADD CONSTRAINT "crm_accounts_sessions_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES crm_accounts(id) ON DELETE CASCADE;
ALTER TABLE "client_accounts" ADD CONSTRAINT "client_accounts_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "client_accounts_sessions" ADD CONSTRAINT "client_accounts_sessions_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES client_accounts(id) ON DELETE CASCADE;
ALTER TABLE "clients_rels" ADD CONSTRAINT "clients_rels_crm_accounts_fk" FOREIGN KEY (crm_accounts_id) REFERENCES crm_accounts(id) ON DELETE CASCADE;
ALTER TABLE "clients_rels" ADD CONSTRAINT "clients_rels_parent_fk" FOREIGN KEY (parent_id) REFERENCES clients(id) ON DELETE CASCADE;
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "projects" ADD CONSTRAINT "projects_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_crm_accounts_fk" FOREIGN KEY (crm_accounts_id) REFERENCES crm_accounts(id) ON DELETE CASCADE;
ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY (parent_id) REFERENCES projects(id) ON DELETE CASCADE;
ALTER TABLE "project_requests" ADD CONSTRAINT "project_requests_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "project_requests" ADD CONSTRAINT "project_requests_project_id_projects_id_fk" FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_project_id_projects_id_fk" FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
ALTER TABLE "invoices_line_items" ADD CONSTRAINT "invoices_line_items_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES invoices(id) ON DELETE CASCADE;
ALTER TABLE "payments" ADD CONSTRAINT "payments_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "payments" ADD CONSTRAINT "payments_invoice_id_invoices_id_fk" FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE SET NULL;
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assignee_id_crm_accounts_id_fk" FOREIGN KEY (assignee_id) REFERENCES crm_accounts(id) ON DELETE SET NULL;
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_project_id_projects_id_fk" FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "messages" ADD CONSTRAINT "messages_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_conversations_id_fk" FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE SET NULL;
ALTER TABLE "messages" ADD CONSTRAINT "messages_project_id_projects_id_fk" FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
ALTER TABLE "resources" ADD CONSTRAINT "resources_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;
ALTER TABLE "resources" ADD CONSTRAINT "resources_project_id_projects_id_fk" FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_client_recipient_id_client_accounts_id_fk" FOREIGN KEY (client_recipient_id) REFERENCES client_accounts(id) ON DELETE SET NULL;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_staff_recipient_id_crm_accounts_id_fk" FOREIGN KEY (staff_recipient_id) REFERENCES crm_accounts(id) ON DELETE SET NULL;
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_assigned_to_id_crm_accounts_id_fk" FOREIGN KEY (assigned_to_id) REFERENCES crm_accounts(id) ON DELETE SET NULL;
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_client_id_clients_id_fk" FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL;

CREATE INDEX crm_accounts_created_at_idx ON crm_accounts USING btree (created_at);
CREATE INDEX crm_accounts_is_paused_idx ON crm_accounts USING btree (is_paused);
CREATE INDEX crm_accounts_provider_account_id_idx ON crm_accounts USING btree (provider_account_id);
CREATE INDEX crm_accounts_updated_at_idx ON crm_accounts USING btree (updated_at);
CREATE UNIQUE INDEX crm_accounts_email_idx ON crm_accounts USING btree (email);
CREATE INDEX crm_accounts_sessions_order_idx ON crm_accounts_sessions USING btree (_order);
CREATE INDEX crm_accounts_sessions_parent_id_idx ON crm_accounts_sessions USING btree (_parent_id);
CREATE INDEX client_accounts_approval_status_idx ON client_accounts USING btree (approval_status);
CREATE INDEX client_accounts_client_idx ON client_accounts USING btree (client_id);
CREATE INDEX client_accounts_created_at_idx ON client_accounts USING btree (created_at);
CREATE INDEX client_accounts_deletion_requested_idx ON client_accounts USING btree (deletion_requested);
CREATE INDEX client_accounts_provider_account_id_idx ON client_accounts USING btree (provider_account_id);
CREATE INDEX client_accounts_updated_at_idx ON client_accounts USING btree (updated_at);
CREATE UNIQUE INDEX client_accounts_email_idx ON client_accounts USING btree (email);
CREATE INDEX client_accounts_sessions_order_idx ON client_accounts_sessions USING btree (_order);
CREATE INDEX client_accounts_sessions_parent_id_idx ON client_accounts_sessions USING btree (_parent_id);
CREATE INDEX clients_created_at_idx ON clients USING btree (created_at);
CREATE INDEX clients_updated_at_idx ON clients USING btree (updated_at);
CREATE UNIQUE INDEX clients_code_idx ON clients USING btree (code);
CREATE INDEX clients_rels_crm_accounts_id_idx ON clients_rels USING btree (crm_accounts_id);
CREATE INDEX clients_rels_order_idx ON clients_rels USING btree ("order");
CREATE INDEX clients_rels_parent_idx ON clients_rels USING btree (parent_id);
CREATE INDEX clients_rels_path_idx ON clients_rels USING btree (path);
CREATE INDEX contacts_client_idx ON contacts USING btree (client_id);
CREATE INDEX contacts_created_at_idx ON contacts USING btree (created_at);
CREATE INDEX contacts_updated_at_idx ON contacts USING btree (updated_at);
CREATE INDEX projects_client_idx ON projects USING btree (client_id);
CREATE INDEX projects_created_at_idx ON projects USING btree (created_at);
CREATE INDEX projects_updated_at_idx ON projects USING btree (updated_at);
CREATE UNIQUE INDEX projects_code_idx ON projects USING btree (code);
CREATE INDEX projects_rels_crm_accounts_id_idx ON projects_rels USING btree (crm_accounts_id);
CREATE INDEX projects_rels_order_idx ON projects_rels USING btree ("order");
CREATE INDEX projects_rels_parent_idx ON projects_rels USING btree (parent_id);
CREATE INDEX projects_rels_path_idx ON projects_rels USING btree (path);
CREATE INDEX project_requests_client_idx ON project_requests USING btree (client_id);
CREATE INDEX project_requests_created_at_idx ON project_requests USING btree (created_at);
CREATE INDEX project_requests_project_idx ON project_requests USING btree (project_id);
CREATE INDEX project_requests_updated_at_idx ON project_requests USING btree (updated_at);
CREATE INDEX invoices_client_idx ON invoices USING btree (client_id);
CREATE INDEX invoices_created_at_idx ON invoices USING btree (created_at);
CREATE INDEX invoices_project_idx ON invoices USING btree (project_id);
CREATE INDEX invoices_updated_at_idx ON invoices USING btree (updated_at);
CREATE UNIQUE INDEX invoices_number_idx ON invoices USING btree (number);
CREATE INDEX invoices_line_items_order_idx ON invoices_line_items USING btree (_order);
CREATE INDEX invoices_line_items_parent_id_idx ON invoices_line_items USING btree (_parent_id);
CREATE INDEX payments_client_idx ON payments USING btree (client_id);
CREATE INDEX payments_created_at_idx ON payments USING btree (created_at);
CREATE INDEX payments_invoice_idx ON payments USING btree (invoice_id);
CREATE INDEX payments_updated_at_idx ON payments USING btree (updated_at);
CREATE INDEX tasks_assignee_idx ON tasks USING btree (assignee_id);
CREATE INDEX tasks_created_at_idx ON tasks USING btree (created_at);
CREATE INDEX tasks_project_idx ON tasks USING btree (project_id);
CREATE INDEX tasks_updated_at_idx ON tasks USING btree (updated_at);
CREATE INDEX conversations_client_idx ON conversations USING btree (client_id);
CREATE INDEX conversations_contact_email_idx ON conversations USING btree (contact_email);
CREATE INDEX conversations_created_at_idx ON conversations USING btree (created_at);
CREATE INDEX conversations_folder_idx ON conversations USING btree (folder);
CREATE INDEX conversations_last_message_at_idx ON conversations USING btree (last_message_at);
CREATE INDEX conversations_mailbox_idx ON conversations USING btree (mailbox);
CREATE INDEX conversations_unread_idx ON conversations USING btree (unread);
CREATE INDEX conversations_updated_at_idx ON conversations USING btree (updated_at);
CREATE INDEX messages_client_idx ON messages USING btree (client_id);
CREATE INDEX messages_conversation_idx ON messages USING btree (conversation_id);
CREATE INDEX messages_created_at_idx ON messages USING btree (created_at);
CREATE INDEX messages_external_id_idx ON messages USING btree (external_id);
CREATE INDEX messages_project_idx ON messages USING btree (project_id);
CREATE INDEX messages_updated_at_idx ON messages USING btree (updated_at);
CREATE INDEX resources_client_idx ON resources USING btree (client_id);
CREATE INDEX resources_created_at_idx ON resources USING btree (created_at);
CREATE INDEX resources_kind_idx ON resources USING btree (kind);
CREATE INDEX resources_project_idx ON resources USING btree (project_id);
CREATE INDEX resources_updated_at_idx ON resources USING btree (updated_at);
CREATE INDEX notifications_client_recipient_idx ON notifications USING btree (client_recipient_id);
CREATE INDEX notifications_created_at_idx ON notifications USING btree (created_at);
CREATE INDEX notifications_read_idx ON notifications USING btree (read);
CREATE INDEX notifications_recipient_type_idx ON notifications USING btree (recipient_type);
CREATE INDEX notifications_staff_recipient_idx ON notifications USING btree (staff_recipient_id);
CREATE INDEX notifications_updated_at_idx ON notifications USING btree (updated_at);
CREATE INDEX enquiries_assigned_to_idx ON enquiries USING btree (assigned_to_id);
CREATE INDEX enquiries_client_idx ON enquiries USING btree (client_id);
CREATE INDEX enquiries_created_at_idx ON enquiries USING btree (created_at);
CREATE INDEX enquiries_email_idx ON enquiries USING btree (email);
CREATE INDEX enquiries_kind_idx ON enquiries USING btree (kind);
CREATE INDEX enquiries_status_idx ON enquiries USING btree (status);
CREATE INDEX enquiries_updated_at_idx ON enquiries USING btree (updated_at);
CREATE INDEX testimonials_created_at_idx ON testimonials USING btree (created_at);
CREATE INDEX testimonials_published_idx ON testimonials USING btree (published);
CREATE INDEX testimonials_updated_at_idx ON testimonials USING btree (updated_at);
