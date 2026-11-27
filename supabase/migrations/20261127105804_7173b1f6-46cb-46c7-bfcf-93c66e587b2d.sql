CREATE TYPE public.app_role AS ENUM ('admin','user');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;

-- First account created becomes the store admin
CREATE OR REPLACE FUNCTION public.assign_first_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role='admin') THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created_assign_admin AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_first_admin();

-- Admin write policies
DROP POLICY "Subcategorias escrita admin" ON public.subcategories;
CREATE POLICY "Admin manage subcategories" ON public.subcategories FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Categorias escrita admin" ON public.categories;
CREATE POLICY "Admin manage categories" ON public.categories FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Produtos escrita admin" ON public.products;
CREATE POLICY "Admin manage products" ON public.products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Catálogos escrita admin" ON public.catalogs;
CREATE POLICY "Admin manage catalogs" ON public.catalogs FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Vínculos escrita admin" ON public.catalog_products;
CREATE POLICY "Admin manage catalog products" ON public.catalog_products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Admin All Catalog Sections" ON public.catalog_sections;
CREATE POLICY "Admin manage catalog sections" ON public.catalog_sections FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Admin All Shares" ON public.catalog_shares;
CREATE POLICY "Admin manage shares" ON public.catalog_shares FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Admin All Views" ON public.catalog_views;
CREATE POLICY "Admin manage views" ON public.catalog_views FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Admin All Clicks" ON public.product_clicks;
CREATE POLICY "Admin manage clicks" ON public.product_clicks FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Admin All Product Images" ON public.product_images;
CREATE POLICY "Admin manage product images" ON public.product_images FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Admin All Store Settings" ON public.store_settings;
CREATE POLICY "Admin manage store settings" ON public.store_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY "Admin All Profiles" ON public.profiles;
CREATE POLICY "Users manage own profile" ON public.profiles FOR ALL TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Analytics: only admins read
DROP POLICY "Leitura de analytics para usuários autenticados" ON public.analytics_events;
DROP POLICY "Leitura de métricas de analytics" ON public.analytics_events;
CREATE POLICY "Admin read analytics" ON public.analytics_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- Public reads limited to published/active content
DROP POLICY "Subcategorias leitura pública" ON public.subcategories;
CREATE POLICY "Public read active subcategories" ON public.subcategories FOR SELECT USING (is_active = true OR public.has_role(auth.uid(),'admin'));
DROP POLICY "Categorias leitura pública" ON public.categories;
CREATE POLICY "Public read active categories" ON public.categories FOR SELECT USING (is_active = true OR public.has_role(auth.uid(),'admin'));
DROP POLICY "Produtos leitura pública" ON public.products;
CREATE POLICY "Public read active products" ON public.products FOR SELECT USING (is_active = true OR public.has_role(auth.uid(),'admin'));
DROP POLICY "Catálogos leitura pública" ON public.catalogs;
CREATE POLICY "Public read published catalogs" ON public.catalogs FOR SELECT USING (is_published = true OR public.has_role(auth.uid(),'admin'));
DROP POLICY "Vínculos produtos-catálogos leitura pública" ON public.catalog_products;
CREATE POLICY "Public read published catalog products" ON public.catalog_products FOR SELECT USING (EXISTS (SELECT 1 FROM public.catalogs c WHERE c.id = catalog_id AND c.is_published = true) OR public.has_role(auth.uid(),'admin'));

-- Public tracking inserts must reference real records
DROP POLICY "Public Insert Shares" ON public.catalog_shares;
CREATE POLICY "Public insert shares" ON public.catalog_shares FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.catalogs c WHERE c.id = catalog_id AND c.is_published = true) AND length(platform) <= 50);
DROP POLICY "Public Insert Views" ON public.catalog_views;
CREATE POLICY "Public insert views" ON public.catalog_views FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.catalogs c WHERE c.id = catalog_id AND c.is_published = true) AND (referrer IS NULL OR length(referrer) <= 500));
DROP POLICY "Public Insert Clicks" ON public.product_clicks;
CREATE POLICY "Public insert clicks" ON public.product_clicks FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.is_active = true) AND length(channel) <= 50);
DROP POLICY "Inserção pública de analytics" ON public.analytics_events;
DROP POLICY "Inserção pública de eventos analíticos" ON public.analytics_events;
CREATE POLICY "Public insert analytics" ON public.analytics_events FOR INSERT WITH CHECK (length(event_type) <= 50 AND (catalog_id IS NULL OR EXISTS (SELECT 1 FROM public.catalogs c WHERE c.id = catalog_id)) AND (product_id IS NULL OR EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id)));

-- Storage: only admins can upload/change/delete
DROP POLICY "Admin Storage Insert" ON storage.objects;
DROP POLICY "Admin Storage Update" ON storage.objects;
DROP POLICY "Admin Storage Delete" ON storage.objects;
DROP POLICY "Upload autenticado de imagens" ON storage.objects;
DROP POLICY "Remoção autenticada de imagens" ON storage.objects;
CREATE POLICY "Admin store-assets insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='store-assets' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin store-assets update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id='store-assets' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin store-assets delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id='store-assets' AND public.has_role(auth.uid(),'admin'));