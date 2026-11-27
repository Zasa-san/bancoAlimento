import { Card, Col, Flex, Row, Statistic, Typography } from "antd";

const { Title } = Typography;

const stats = [
  { title: "Donantes", value: 12 },
  { title: "Entregas", value: 5 },
  { title: "Productos en stock", value: 87 },
];

const Dashboard = () => (
  <Flex vertical gap="large" style={{ padding: 24 }}>
    <Title level={3} style={{ margin: 0 }}>
      Dashboard
    </Title>
    <Row gutter={[16, 16]}>
      {stats.map(({ title, value }) => (
        <Col key={title} xs={24} sm={12} lg={8}>
          <Card>
            <Statistic title={title} value={value} />
          </Card>
        </Col>
      ))}
    </Row>
  </Flex>
);

export { Dashboard };
