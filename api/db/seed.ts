import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveData } from './index';
import type { Trademark, Patent, Application, License, Infringement, ApplicationNote } from '../../shared/types';

function generateId() {
  return uuidv4();
}

const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString().split('T')[0];
};

export function seedMockData() {
  const db = getDatabase();
  
  if (db.trademarks.length > 0) {
    return;
  }

  const now = new Date().toISOString();
  const today = new Date();

  const trademarks: Trademark[] = [
    {
      id: generateId(),
      type: 'trademark',
      applicationNumber: 'CN20200012345',
      name: '创新科技',
      category: '科技服务',
      region: 'CN',
      applicationDate: '2020-03-15',
      grantDate: '2021-06-20',
      expiryDate: addDays(today, 20),
      status: 'granted',
      trademarkClass: ['第9类', '第35类', '第42类'],
      registrationNumber: '12345678',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'trademark',
      applicationNumber: 'CN20210023456',
      name: '智联未来',
      category: '通讯服务',
      region: 'CN',
      applicationDate: '2021-05-10',
      grantDate: '2022-08-15',
      expiryDate: addDays(today, 75),
      status: 'granted',
      trademarkClass: ['第9类', '第38类'],
      registrationNumber: '23456789',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'trademark',
      applicationNumber: 'CN20220034567',
      name: '数字方舟',
      category: '软件服务',
      region: 'CN',
      applicationDate: '2022-07-20',
      grantDate: '2023-10-25',
      expiryDate: addDays(today, 120),
      status: 'granted',
      trademarkClass: ['第9类', '第41类', '第42类'],
      registrationNumber: '34567890',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'trademark',
      applicationNumber: 'CN20230045678',
      name: '云端智慧',
      category: '云计算',
      region: 'CN',
      applicationDate: '2023-02-18',
      grantDate: '2024-05-22',
      expiryDate: addDays(today, 300),
      status: 'granted',
      trademarkClass: ['第9类', '第35类', '第42类'],
      registrationNumber: '45678901',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'trademark',
      applicationNumber: 'CN20240056789',
      name: '智慧领航',
      category: '人工智能',
      region: 'CN',
      applicationDate: '2024-01-15',
      grantDate: undefined,
      expiryDate: addDays(today, 3650),
      status: 'pending',
      trademarkClass: ['第9类', '第42类'],
      registrationNumber: undefined,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'trademark',
      applicationNumber: 'US20220000123',
      name: 'TechVision',
      category: 'Technology',
      region: 'US',
      applicationDate: '2022-04-10',
      grantDate: '2023-11-20',
      expiryDate: addDays(today, 200),
      status: 'granted',
      trademarkClass: ['Class 9', 'Class 42'],
      registrationNumber: 'US1234567',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'trademark',
      applicationNumber: 'EU20230000456',
      name: 'SmartLink',
      category: 'Communication',
      region: 'EU',
      applicationDate: '2023-06-25',
      grantDate: '2024-03-15',
      expiryDate: addDays(today, 500),
      status: 'granted',
      trademarkClass: ['Class 9', 'Class 38'],
      registrationNumber: 'EU0123456',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const patents: Patent[] = [
    {
      id: generateId(),
      type: 'patent',
      applicationNumber: 'CN202010123456.7',
      name: '一种基于深度学习的图像识别方法',
      category: '人工智能',
      region: 'CN',
      applicationDate: '2020-02-28',
      grantDate: '2022-09-15',
      expiryDate: addDays(today, 45),
      status: 'granted',
      patentType: 'invention',
      inventor: '张三、李四',
      applicant: '创新科技有限公司',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'patent',
      applicationNumber: 'CN202120234567.8',
      name: '一种可折叠电子设备支架',
      category: '机械结构',
      region: 'CN',
      applicationDate: '2021-04-12',
      grantDate: '2022-01-20',
      expiryDate: addDays(today, 100),
      status: 'granted',
      patentType: 'utility',
      inventor: '王五',
      applicant: '创新科技有限公司',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'patent',
      applicationNumber: 'CN202230345678.9',
      name: '智能终端设备',
      category: '外观设计',
      region: 'CN',
      applicationDate: '2022-08-05',
      grantDate: '2023-03-10',
      expiryDate: addDays(today, 180),
      status: 'granted',
      patentType: 'design',
      inventor: '设计团队',
      applicant: '创新科技有限公司',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'patent',
      applicationNumber: 'CN202310456789.0',
      name: '一种分布式数据存储系统及方法',
      category: '云计算',
      region: 'CN',
      applicationDate: '2023-05-18',
      grantDate: undefined,
      expiryDate: addDays(today, 3650),
      status: 'pending',
      patentType: 'invention',
      inventor: '赵六、钱七',
      applicant: '创新科技有限公司',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'patent',
      applicationNumber: 'CN202410123456.1',
      name: '一种自然语言处理模型训练方法',
      category: '人工智能',
      region: 'CN',
      applicationDate: '2024-02-20',
      grantDate: undefined,
      expiryDate: addDays(today, 3650),
      status: 'pending',
      patentType: 'invention',
      inventor: '孙八、周九',
      applicant: '创新科技有限公司',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId(),
      type: 'patent',
      applicationNumber: 'US20221000123',
      name: 'Machine Learning Based Image Recognition System',
      category: 'AI Technology',
      region: 'US',
      applicationDate: '2022-03-15',
      grantDate: '2024-01-20',
      expiryDate: addDays(today, 250),
      status: 'granted',
      patentType: 'invention',
      inventor: 'Zhang San, Li Si',
      applicant: 'Innovation Tech Co., Ltd.',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const applicationNotes: Record<string, ApplicationNote[]> = {};
  
  const app1Id = generateId();
  const app2Id = generateId();
  const app3Id = generateId();

  applicationNotes[app1Id] = [
    { id: generateId(), date: '2024-01-15', content: '提交商标注册申请', fileUrl: undefined },
    { id: generateId(), date: '2024-02-10', content: '收到商标局受理通知书', fileUrl: '/files/acceptance-notice.pdf' },
    { id: generateId(), date: '2024-04-15', content: '进入实质审查阶段', fileUrl: undefined },
  ];

  applicationNotes[app2Id] = [
    { id: generateId(), date: '2023-05-18', content: '提交发明专利申请', fileUrl: undefined },
    { id: generateId(), date: '2023-06-25', content: '收到专利局受理通知书', fileUrl: '/files/patent-acceptance.pdf' },
    { id: generateId(), date: '2023-11-20', content: '专利申请公布', fileUrl: '/files/publication-notice.pdf' },
  ];

  applicationNotes[app3Id] = [
    { id: generateId(), date: '2024-02-20', content: '提交发明专利申请', fileUrl: undefined },
    { id: generateId(), date: '2024-03-15', content: '收到专利局受理通知书', fileUrl: '/files/patent-acceptance-2.pdf' },
  ];

  const applications: Application[] = [
    {
      id: app1Id,
      ipId: trademarks[4].id,
      ipType: 'trademark',
      status: 'examining',
      agency: '北京市集佳律师事务所',
      notes: applicationNotes[app1Id],
      createdAt: '2024-01-20T10:00:00.000Z',
    },
    {
      id: app2Id,
      ipId: patents[3].id,
      ipType: 'patent',
      status: 'publication',
      agency: '上海专利商标事务所有限公司',
      notes: applicationNotes[app2Id],
      createdAt: '2023-06-01T10:00:00.000Z',
    },
    {
      id: app3Id,
      ipId: patents[4].id,
      ipType: 'patent',
      status: 'accepted',
      agency: '广州三环专利商标代理有限公司',
      notes: applicationNotes[app3Id],
      createdAt: '2024-03-01T10:00:00.000Z',
    },
  ];

  const licenses: License[] = [
    {
      id: generateId(),
      trademarkId: trademarks[0].id,
      trademarkName: trademarks[0].name,
      partnerName: '北京科技发展有限公司',
      scope: '中国大陆地区，非独占性使用许可，用于产品包装及宣传推广',
      startDate: '2023-01-01',
      endDate: addDays(today, 60),
      status: 'active',
      createdAt: now,
    },
    {
      id: generateId(),
      trademarkId: trademarks[1].id,
      trademarkName: trademarks[1].name,
      partnerName: '上海智能科技有限公司',
      scope: '华东地区，独占性使用许可，用于智能设备生产及销售',
      startDate: '2023-06-01',
      endDate: addDays(today, 200),
      status: 'active',
      createdAt: now,
    },
    {
      id: generateId(),
      trademarkId: trademarks[2].id,
      trademarkName: trademarks[2].name,
      partnerName: '深圳数字技术有限公司',
      scope: '华南地区，非独占性使用许可，用于软件产品销售',
      startDate: '2022-01-01',
      endDate: '2024-12-31',
      status: 'pending_renewal',
      createdAt: now,
    },
  ];

  const infringements: Infringement[] = [
    {
      id: generateId(),
      ipId: trademarks[0].id,
      ipType: 'trademark',
      ipName: trademarks[0].name,
      description: '发现某电商平台上有商家未经授权使用"创新科技"商标销售同类产品',
      foundDate: '2024-03-10',
      infringer: '某电商店铺',
      status: 'letter_sent',
      notes: '已发送律师函，对方正在沟通中',
      createdAt: now,
    },
    {
      id: generateId(),
      ipId: patents[0].id,
      ipType: 'patent',
      ipName: patents[0].name,
      description: '发现某公司生产的图像识别设备涉嫌侵犯我司发明专利',
      foundDate: '2024-05-15',
      infringer: '某某科技有限公司',
      status: 'investigating',
      notes: '正在收集证据，准备进行技术比对',
      createdAt: now,
    },
    {
      id: generateId(),
      ipId: trademarks[1].id,
      ipType: 'trademark',
      ipName: trademarks[1].name,
      description: '发现某公司在其产品包装上使用与"智联未来"近似的商标',
      foundDate: '2024-01-20',
      infringer: '某某通讯设备公司',
      status: 'settled',
      notes: '双方已达成和解协议，对方已停止侵权行为并支付赔偿金',
      createdAt: now,
    },
  ];

  db.trademarks = trademarks;
  db.patents = patents;
  db.applications = applications;
  db.applicationNotes = applicationNotes;
  db.licenses = licenses;
  db.infringements = infringements;

  saveData();
}
