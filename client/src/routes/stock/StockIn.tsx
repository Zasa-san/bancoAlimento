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
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import {
  type StockInFormValues,
  type StockInInput,
  stockInSchema,
} from "../../schemas";
import { createIngress, getErrorMessage, listProducts } from "../../services";
import {
  getFormErrorMessage,
  setZodFieldErrors,
} from "../../services/formErrors";
import type { ProductDto } from "../../types";
import { PRODUCT_UNIT_LABELS } from "../../types";

const StockIn = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<StockInFormValues>();
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    listProducts()
      .then((result) => {
        if (!ignore) {
          setProducts(result.filter((product) => product.active));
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

  const options = products.map((product) => ({
    value: product.id,
    label: `${product.name} (${PRODUCT_UNIT_LABELS[product.unit]})`,
  }));

  const handleSubmit = async (values: StockInFormValues) => {
    const parsed = stockInSchema.safeParse(values);

    if (!parsed.success) {
      setZodFieldErrors(form, parsed.error);
      return;
    }

    const input: StockInInput = parsed.data;

    setSubmitting(true);
    setError(null);

    try {
      await createIngress(input);
      message.success("Ingreso registrado");
      await navigate("/stock");
    } catch (err) {
      setError(
        getFormErrorMessage(form, err, "No se pudo registrar el ingreso."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Ingresar stock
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
          initialValues={{ quantity: 1, expiryDate: "", notes: "" }}
        >
          <Form.Item name="product" label="Producto">
            <Select
              options={options}
              showSearch
              optionFilterProp="label"
              placeholder="Seleccioná un producto"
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
          <Form.Item name="expiryDate" label="Fecha de vencimiento">
            <Input type="date" />
          </Form.Item>
          <Form.Item name="notes" label="Notas">
            <Input.TextArea rows={3} maxLength={500} />
          </Form.Item>

          <Flex gap="small">
            <Button type="primary" htmlType="submit" loading={submitting}>
              Registrar ingreso
            </Button>
            <Button onClick={() => navigate("/stock")}>Cancelar</Button>
          </Flex>
        </Form>
      </Card>
    </Flex>
  );
};

export { StockIn };
