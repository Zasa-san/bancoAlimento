import { Alert, App, Button, Card, Flex, Form, Spin, Typography } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import {
  productFormSchema,
  type ProductFormValues,
  type UpdateProductPayload,
} from "../../schemas";
import { getErrorMessage, getProduct, updateProduct } from "../../services";
import {
  getFormErrorMessage,
  setZodFieldErrors,
} from "../../services/formErrors";
import { ProductFields } from "./ProductFields";

const ProductEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<ProductFormValues>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }

    let ignore = true;

    getProduct(id)
      .then((product) => {
        if (!ignore) {
          return;
        }

        form.setFieldsValue({
          name: product.name,
          unit: product.unit,
          active: product.active,
        });
      })
      .catch((err) => {
        if (ignore) {
          setLoadError(getErrorMessage(err, "No se pudo cargar el producto."));
        }
      })
      .finally(() => {
        if (ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = false;
    };
  }, [id, form]);

  const handleSubmit = async (values: ProductFormValues) => {
    if (!id) {
      return;
    }

    const parsed = productFormSchema.safeParse(values);

    if (!parsed.success) {
      setZodFieldErrors(form, parsed.error);
      return;
    }

    const payload: UpdateProductPayload = parsed.data;

    setSubmitting(true);
    setError(null);

    try {
      await updateProduct(id, payload);
      message.success("Producto actualizado");
      await navigate("/products");
    } catch (err) {
      setError(
        getFormErrorMessage(form, err, "No se pudo actualizar el producto."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!id) {
    return (
      <Flex vertical gap="middle" style={{ padding: 24 }}>
        <Alert type="error" title="Producto inválido." showIcon />
        <Button onClick={() => navigate("/products")}>Volver al listado</Button>
      </Flex>
    );
  }

  if (loading) {
    return (
      <Flex align="center" justify="center" style={{ padding: 48 }}>
        <Spin size="large" />
      </Flex>
    );
  }

  if (loadError) {
    return (
      <Flex vertical gap="middle" style={{ padding: 24 }}>
        <Alert type="error" title={loadError} showIcon />
        <Button onClick={() => navigate("/products")}>Volver al listado</Button>
      </Flex>
    );
  }

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Editar producto
        </Typography.Title>
        <Button onClick={() => navigate("/products")}>Volver</Button>
      </Flex>

      {error && <Alert type="error" title={error} showIcon />}

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          disabled={submitting}
        >
          <ProductFields />

          <Flex gap="small">
            <Button type="primary" htmlType="submit" loading={submitting}>
              Guardar
            </Button>
            <Button onClick={() => navigate("/products")}>Cancelar</Button>
          </Flex>
        </Form>
      </Card>
    </Flex>
  );
};

export { ProductEdit };
