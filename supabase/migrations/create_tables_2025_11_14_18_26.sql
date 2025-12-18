-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table for user data
CREATE TABLE IF NOT EXISTS public.profiles_2025_11_14_18_26 (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create products table
CREATE TABLE IF NOT EXISTS public.products_2025_11_14_18_26 (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'camiseta', 'ecobag', 'caneca'
  price DECIMAL(10,2) NOT NULL DEFAULT 50.00,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS public.orders_2025_11_14_18_26 (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_type TEXT NOT NULL, -- 'camiseta', 'ecobag', 'caneca'
  shirt_model TEXT, -- 'oversize', 'babylok', 'algodao', 'poliester'
  size TEXT, -- 'P', 'M', 'G', 'GG'
  is_personalized BOOLEAN DEFAULT false,
  art_file_url TEXT,
  full_sublimation BOOLEAN DEFAULT false,
  total_price DECIMAL(10,2) NOT NULL,
  payment_method TEXT, -- 'pix', 'boleto', 'cartao'
  payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'cancelled'
  order_specifications JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert sample products
INSERT INTO public.products_2025_11_14_18_26 (name, category, price, description, image_url) VALUES
('Camiseta Personalizada', 'camiseta', 50.00, 'Camiseta 100% algodão com personalização exclusiva', 'images/mockup enfermagem preto personalizado v2.png'),
('Ecobag Personalizada', 'ecobag', 35.00, 'Ecobag sustentável com sua arte personalizada', 'images/WhatsApp Image 2025-11-14 at 12.54.05.jpeg'),
('Caneca Personalizada', 'caneca', 25.00, 'Caneca de porcelana com impressão de alta qualidade', NULL);

-- Enable RLS
ALTER TABLE public.profiles_2025_11_14_18_26 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products_2025_11_14_18_26 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders_2025_11_14_18_26 ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own profile" ON public.profiles_2025_11_14_18_26
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles_2025_11_14_18_26
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles_2025_11_14_18_26
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Anyone can view products" ON public.products_2025_11_14_18_26
  FOR SELECT USING (true);

CREATE POLICY "Users can view own orders" ON public.orders_2025_11_14_18_26
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders" ON public.orders_2025_11_14_18_26
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders" ON public.orders_2025_11_14_18_26
  FOR UPDATE USING (auth.uid() = user_id);

-- Create function to handle user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user_2025_11_14_18_26()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles_2025_11_14_18_26 (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user profile creation
CREATE OR REPLACE TRIGGER on_auth_user_created_2025_11_14_18_26
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_2025_11_14_18_26();