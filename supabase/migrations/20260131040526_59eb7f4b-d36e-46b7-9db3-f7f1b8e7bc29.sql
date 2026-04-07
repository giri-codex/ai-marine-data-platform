-- Create enum for data run status
CREATE TYPE public.data_run_status AS ENUM ('pending', 'approved', 'rejected', 'processing', 'completed', 'failed');

-- Create data_runs table to track all data processing runs
CREATE TABLE public.data_runs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'ocean',
    status data_run_status NOT NULL DEFAULT 'pending',
    file_url TEXT,
    file_size BIGINT DEFAULT 0,
    records_processed INTEGER DEFAULT 0,
    errors_count INTEGER DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create system_logs table for system monitoring
CREATE TABLE public.system_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'info',
    message TEXT NOT NULL,
    component TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create data_approvals table for approval workflow
CREATE TABLE public.data_approvals (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    data_run_id UUID REFERENCES public.data_runs(id) ON DELETE CASCADE,
    requested_by UUID,
    approved_by UUID,
    status data_run_status NOT NULL DEFAULT 'pending',
    comments TEXT,
    requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.data_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_approvals ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (admin dashboard is public for now)
CREATE POLICY "Allow public read access to data_runs"
ON public.data_runs FOR SELECT
USING (true);

CREATE POLICY "Allow public read access to system_logs"
ON public.system_logs FOR SELECT
USING (true);

CREATE POLICY "Allow public read access to data_approvals"
ON public.data_approvals FOR SELECT
USING (true);

-- Allow public insert for demo purposes
CREATE POLICY "Allow public insert to data_runs"
ON public.data_runs FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow public insert to system_logs"
ON public.system_logs FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow public insert to data_approvals"
ON public.data_approvals FOR INSERT
WITH CHECK (true);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for data_runs
CREATE TRIGGER update_data_runs_updated_at
BEFORE UPDATE ON public.data_runs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some initial system logs
INSERT INTO public.system_logs (event_type, severity, message, component) VALUES
('system_start', 'info', 'System initialized successfully', 'core'),
('api_connect', 'info', 'Connected to OBIS marine data API', 'api'),
('api_connect', 'info', 'Connected to Open-Meteo weather API', 'api'),
('database_sync', 'info', 'Database synchronized', 'database');

-- Enable realtime for these tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.data_runs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.system_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.data_approvals;