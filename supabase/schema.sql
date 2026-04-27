-- ============================================================
-- GESTOR FINANCIERO — Database Schema
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

-- --------------------------------------------------------
-- INGRESOS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ingresos (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount      NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
  currency    VARCHAR(3)  NOT NULL CHECK (currency IN ('ARS', 'USD')),
  description TEXT,
  date        DATE        NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.ingresos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ingresos: solo el dueño"
  ON public.ingresos FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- MERCADERÍA
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mercaderia (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  description TEXT        NOT NULL,
  amount      NUMERIC(15, 2) NOT NULL CHECK (amount >= 0),
  currency    VARCHAR(3)  NOT NULL CHECK (currency IN ('ARS', 'USD')),
  date        DATE        NOT NULL,
  image_url   TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.mercaderia ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mercaderia: solo el dueño"
  ON public.mercaderia FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- DEUDAS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.deudas (
  id             UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id        UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  creditor       TEXT        NOT NULL,
  amount         NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
  currency       VARCHAR(3)  NOT NULL CHECK (currency IN ('ARS', 'USD')),
  due_date       DATE,
  status         VARCHAR(10) NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'pagado')),
  description    TEXT,
  attachment_url TEXT,
  paid_at        TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.deudas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "deudas: solo el dueño"
  ON public.deudas FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- SERVICIOS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.servicios (
  id             UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id        UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name           TEXT        NOT NULL,
  amount         NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
  currency       VARCHAR(3)  NOT NULL CHECK (currency IN ('ARS', 'USD')),
  due_date       DATE,
  status         VARCHAR(10) NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'pagado')),
  description    TEXT,
  attachment_url TEXT,
  recurrent      BOOLEAN     NOT NULL DEFAULT FALSE,
  paid_at        TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.servicios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "servicios: solo el dueño"
  ON public.servicios FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- EGRESOS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.egresos (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount      NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
  currency    VARCHAR(3)  NOT NULL CHECK (currency IN ('ARS', 'USD')),
  description TEXT,
  date        DATE        NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.egresos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "egresos: solo el dueño"
  ON public.egresos FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- SALDO INICIAL — Configuración (1 fila por usuario)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saldo_inicial (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  saldo_ars   NUMERIC(15, 2) NOT NULL DEFAULT 0.00 CHECK (saldo_ars >= 0),
  saldo_usd   NUMERIC(15, 2) NOT NULL DEFAULT 0.00 CHECK (saldo_usd >= 0),
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.saldo_inicial ENABLE ROW LEVEL SECURITY;

CREATE POLICY "saldo_inicial: solo el dueño"
  ON public.saldo_inicial FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- FUN FUND — Configuración (1 fila por usuario)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.fun_fund_config (
  id                  UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id             UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  monthly_percentage  NUMERIC(5, 2) NOT NULL DEFAULT 10.00
                      CHECK (monthly_percentage >= 0 AND monthly_percentage <= 100),
  created_at          TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at          TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.fun_fund_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "fun_fund_config: solo el dueño"
  ON public.fun_fund_config FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- FUN FUND — Transacciones
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.fun_fund_transactions (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount      NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
  currency    VARCHAR(3)  NOT NULL CHECK (currency IN ('ARS', 'USD')),
  type        VARCHAR(10) NOT NULL CHECK (type IN ('ingreso', 'egreso')),
  description TEXT,
  date        DATE        NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.fun_fund_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "fun_fund_transactions: solo el dueño"
  ON public.fun_fund_transactions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- FUN FUND — Lista de deseos
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.fun_fund_wishes (
  id             UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id        UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name           TEXT        NOT NULL,
  target_amount  NUMERIC(15, 2) NOT NULL CHECK (target_amount > 0),
  currency       VARCHAR(3)  NOT NULL CHECK (currency IN ('ARS', 'USD')),
  priority       INTEGER     NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.fun_fund_wishes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "fun_fund_wishes: solo el dueño"
  ON public.fun_fund_wishes FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- --------------------------------------------------------
-- TRIGGER: updated_at automático para todas las tablas
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'ingresos', 'egresos', 'mercaderia', 'deudas',
    'servicios', 'fun_fund_config', 'fun_fund_transactions', 'fun_fund_wishes', 'saldo_inicial'
  ] LOOP
    EXECUTE format(
      'CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at()',
      t
    );
  END LOOP;
END;
$$;

-- --------------------------------------------------------
-- STORAGE BUCKETS (ejecutar desde Dashboard > Storage si preferís UI)
-- --------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('mercaderia',  'mercaderia',  FALSE),
  ('deudas',      'deudas',      FALSE),
  ('servicios',   'servicios',   FALSE)
ON CONFLICT (id) DO NOTHING;

-- Políticas de storage: solo el dueño puede leer/escribir sus archivos
CREATE POLICY "storage mercaderia: owner" ON storage.objects
  FOR ALL USING (
    bucket_id = 'mercaderia' AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "storage deudas: owner" ON storage.objects
  FOR ALL USING (
    bucket_id = 'deudas' AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "storage servicios: owner" ON storage.objects
  FOR ALL USING (
    bucket_id = 'servicios' AND auth.uid()::text = (storage.foldername(name))[1]
  );
