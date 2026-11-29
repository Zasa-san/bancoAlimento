import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Form,
  Input,
  InputNumber,
  Select,
  Typography,
} from "antd";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import {
  type StockOutFormValues,
  type StockOutInput,
  stockOutSchema,
} from "../../schemas";
import {
  createEgress,
  getErrorMessage,
  getStock,
  listProducts,
} from "../../services";
import {
  getFormErrorMessage,
  setZodFieldErrors,
} from "../../services/formErrors";
import type { ProductDto, ProductStockDto } from "../../types";
import {
  PRODUCT_UNIT_LABELS,
  STOCK_OUT_REASON_LABELS,
  STOCK_OUT_REASONS,
} from "../../types";
import { formatMonth } from "../../utils/format";

const StockOut = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { message } = App.useApp();
  const [form] = Form.useForm<StockOutFormValues>();
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [lots, setLots] = useState<ProductStockDto["lots"]>([]);
  const [loadingLots, setLoadingLots] = useState(
    Boolean(searchParams.get("productId")),
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const appliedInitialExpiry = useRef(false);

  const initialProduct = searchParams.get("productId") ?? undefined;
  const initialExpiry = searchParams.get("expiryMonth") ?? undefined;
  const productId = Form.useWatch("product", form);

  useEffect(() => {
    let ignore = false;

    listProducts()
      .then((result) => {
        if (!ignore) {
          setProducts(result);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setLoadError(
            getErrorMessage(err, "No se pudieron cargar los productos."),
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoadingProducts(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!productId) {
      return;
    }

    let ignore = false;

    getStock(productId)
      .then((result) => {
        if (!ignore) {
          const available = result.lots.filter((lot) => lot.quantity > 0);

          setLots(available);

          if (
            !appliedInitialExpiry.current &&
            initialExpiry &&
            available.some((lot) => lot.expiryMonth === initialExpiry)
          ) {
            form.setFieldValue("expiryMonth", initialExpiry);
          }

          appliedInitialExpiry.current = true;
        }
      })
      .catch((err) => {
        if (!ignore) {
          setLots([]);
          setError(getErrorMessage(err, "No se pudo cargar el stock."));
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoadingLots(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [productId, form, initialExpiry]);

  const selectedProduct = products.find((product) => product.id === productId);
  const unit = selectedProduct ? PRODUCT_UNIT_LABELS[selectedProduct.unit] : "";

  const productOptions = products.map((product) => ({
    value: product.id,
    label: `${product.name} (${PRODUCT_UNIT_LABELS[product.unit]})`,
  }));

  const lotOptions = lots.map((lot) => ({
    value: lot.expiryMonth,
    label: `${formatMonth(lot.expiryMonth)} · ${lot.quantity} ${unit}`,
  }));

  const reasonOptions = STOCK_OUT_REASONS.map((reason) => ({
    value: reason,
    label: STOCK_OUT_REASON_LABELS[reason],
  }));

  const handleSubmit = async (values: StockOutFormValues) => {
    const parsed = stockOutSchema.safeParse(values);

    if (!parsed.success) {
      setZodFieldErrors(form, parsed.error);
      return;
    }

    const input: StockOutInput = {
      product: parsed.data.product,
      quantity: parsed.data.quantity,
      expiryDate: `${parsed.data.expiryMonth}-01`,
      reason: parsed.data.reason,
      notes: parsed.data.notes,
    };

    setSubmitting(true);
    setError(null);

    try {
      await createEgress(input);
      message.success("Egreso registrado");
      await navigate("/stock");
    } catch (err) {
      setError(
        getFormErrorMessage(form, err, "No se pudo registrar el egreso."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Egresar stock
        </Typography.Title>
        <Button onClick={() => navigate("/stock")}>Volver</Button>
      </Flex>

      {loadError && <Alert type="error" title={loadError} showIcon />}
      {error && <Alert type="error" title={error} showIcon />}

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          disabled={submitting || loadingProducts || Boolean(loadError)}
          initialValues={{
            product: initialProduct,
            quantity: 1,
            expiryMonth: undefined,
            reason: "loss",
            notes: "",
          }}
        >
          <Form.Item name="product" label="Producto">
            <Select
              options={productOptions}
              showSearch
              optionFilterProp="label"
              placeholder="Seleccioná un producto"
              onChange={() => {
                setLots([]);
                setLoadingLots(true);
                form.setFieldValue("expiryMonth", undefined);
              }}
            />
          </Form.Item>
          <Form.Item name="expiryMonth" label="Lote">
            <Select
              options={lotOptions}
              loading={loadingLots}
              disabled={!productId || loadingLots}
              placeholder="Seleccioná el vencimiento"
            />
          </Form.Item>
          <Form.Item name="quantity" label="Cantidad">
            <InputNumber
              min={1}
              step={1}
              precision={0}
              style={{ width: "100%" }}
            />
          </Form.Item>
          <Form.Item name="reason" label="Motivo">
            <Select options={reasonOptions} />
          </Form.Item>
          <Form.Item name="notes" label="Notas">
            <Input.TextArea rows={3} maxLength={500} />
          </Form.Item>

          {productId && !loadingLots && lots.length === 0 && (
            <Alert
              type="info"
              title="No hay stock disponible para este producto."
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Flex gap="small">
            <Button type="primary" htmlType="submit" loading={submitting}>
              Registrar egreso
            </Button>
            <Button onClick={() => navigate("/stock")}>Cancelar</Button>
          </Flex>
        </Form>
      </Card>
    </Flex>
  );
};

export { StockOut };
