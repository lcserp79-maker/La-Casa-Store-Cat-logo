import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  adminChangePin,
  adminDeleteProduct,
  adminListProducts,
  adminSaveProduct,
  adminSetProductActive,
  adminUpdateStore,
} from "@/lib/catalog/catalog.functions";
import { catalogQueryOptions } from "@/lib/catalog/queries";
import type { Product, StoreConfig } from "@/lib/catalog/types";
import { useCatalog } from "../CatalogProvider";

const ADMIN_PRODUCTS_KEY = ["admin", "products"] as const;

export function useAdminCatalog() {
  const { adminToken, setAdminToken } = useCatalog();
  const queryClient = useQueryClient();
  const token = adminToken ?? "";

  const list = useServerFn(adminListProducts);
  const save = useServerFn(adminSaveProduct);
  const setActive = useServerFn(adminSetProductActive);
  const remove = useServerFn(adminDeleteProduct);
  const updateStoreFn = useServerFn(adminUpdateStore);
  const changePinFn = useServerFn(adminChangePin);

  const onError = (error: unknown) => {
    if (error instanceof Error && error.message.includes("UNAUTHORIZED")) {
      setAdminToken(null);
      toast.error("Sessão expirada. Digite o PIN novamente.");
    } else {
      toast.error(error instanceof Error && error.message ? error.message : "Algo deu errado. Tente novamente.");
    }
  };

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ADMIN_PRODUCTS_KEY }),
      queryClient.invalidateQueries({ queryKey: catalogQueryOptions.queryKey }),
    ]);

  const productsQuery = useQuery({
    queryKey: [...ADMIN_PRODUCTS_KEY, token],
    queryFn: async () => {
      try {
        return await list({ data: { token } });
      } catch (error) {
        onError(error);
        throw error;
      }
    },
    enabled: token !== "",
    retry: false,
  });

  const saveProduct = useMutation({
    mutationFn: async (product: Parameters<typeof save>[0]["data"]["product"]) => {
      return await save({ data: { token, product } });
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Produto salvo com sucesso!");
    },
    onError,
  });

  const setProductActive = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return await setActive({ data: { token, id, isActive } });
    },
    onSuccess: async () => {
      await refresh();
    },
    onError,
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: string) => {
      return await remove({ data: { token, id } });
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Produto excluído com sucesso!");
    },
    onError,
  });

  const updateStore = useMutation({
    mutationFn: async (config: StoreConfig) => {
      return await updateStoreFn({ data: { token, config } });
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Configurações salvas!");
    },
    onError,
  });

  const changePin = useMutation({
    mutationFn: async ({ currentPin, newPin }: { currentPin: string; newPin: string }) => {
      const result = await changePinFn({ data: { token, currentPin, newPin } });
      if (!result.ok) throw new Error("PIN atual incorreto.");
      setAdminToken(result.token);
      return result;
    },
    onError,
  });

  return {
    products: productsQuery.data ?? [],
    loading: productsQuery.isLoading,
    failed: productsQuery.isError,
    saveProduct,
    setProductActive,
    deleteProduct,
    updateStore,
    changePin,
  };
}
