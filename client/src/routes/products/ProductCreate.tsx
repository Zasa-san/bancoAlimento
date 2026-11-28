import { Alert, App, Button, Card, Flex, Form, Typography } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";

import {
  productFormSchema,
  type ProductFormValues,
  type ProductInput,
} from "../../schemas";
import { createProduct } from "../../services";
import {
  getFormErrorMessage,
  setZodFieldErrors,
} from "../../services/formErrors";
import { ProductFields } from "./ProductFields";

const ProductCreate = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<ProductFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (values: ProductFormValues) => {
    const parsed = productFormSchema.safeParse(values);

    if (!parsed.success) {
      setZodFieldErrors(form, parsed.error);
      return;
    }

    const input: ProductInput = parsed.data;

    setSubmitting(true);
    setError(null);

    try {
      await createProduct(input);
      message.success("Producto creado");
      await navigate("/products");
    } catch (err) {
      setError(getFormErrorMessage(form, err, "No se pudo crear el producto."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Flex vertical gap="large" style={{ padding: 24 }}>
      <Flex justify="space-between" align="center">
        <Typography.Title level={3} style={{ margin: 0 }}>
          Nuevo producto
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
          initialValues={{
            name: "",
            unit: "unit",
            active: true,
          }}
        >
          <ProductFields />

          <Flex gap="small">
            <Button type="primary" htmlType="submit" loading={submitting}>
              Crear
            </Button>
            <Button onClick={() => navigate("/products")}>Cancelar</Button>
          </Flex>
        </Form>
      </Card>
    </Flex>
  );
};

export { ProductCreate };
