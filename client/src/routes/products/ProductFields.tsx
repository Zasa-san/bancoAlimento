import { Form, Input, Select, Switch } from "antd";

import { PRODUCT_UNIT_LABELS, PRODUCT_UNITS } from "../../types";

const UNIT_OPTIONS = PRODUCT_UNITS.map((unit) => ({
  value: unit,
  label: PRODUCT_UNIT_LABELS[unit],
}));

const ProductFields = () => (
  <>
    <Form.Item name="name" label="Nombre">
      <Input placeholder="Ej: Lata de tomate" />
    </Form.Item>
    <Form.Item name="unit" label="Unidad">
      <Select options={UNIT_OPTIONS} />
    </Form.Item>
    <Form.Item name="active" label="Activo" valuePropName="checked">
      <Switch />
    </Form.Item>
  </>
);

export { ProductFields };
