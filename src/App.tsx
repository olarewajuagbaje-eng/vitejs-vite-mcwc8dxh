import { useState, useEffect, useRef } from "react";

const COLORS = {
  gcp: "#4285F4",
  aws: "#FF9900",
  azure: "#0078D4",
  bg: "#0a0c10",
  surface: "#111318",
  card: "#161b22",
  border: "#21262d",
  text: "#e6edf3",
  muted: "#8b949e",
  accent: "#58a6ff",
};

const NAV_ITEMS = [
  { id: "home", icon: "🏠", label: "Dashboard" },
  { id: "foundation", icon: "📐", label: "Cloud Foundations" },
  { id: "gcp", icon: "🔵", label: "Google Cloud" },
  { id: "aws", icon: "🟠", label: "Amazon AWS" },
  { id: "azure", icon: "🔷", label: "Microsoft Azure" },
  { id: "compare", icon: "⚖️", label: "Compare Clouds" },
  { id: "projects", icon: "🚀", label: "Projects & Labs" },
  { id: "certs", icon: "🏆", label: "Certifications" },
  { id: "quiz", icon: "🧠", label: "Quiz Engine" },
];

const GCP_PRODUCTS = [
  {
    category: "Compute",
    icon: "💻",
    color: "#4285F4",
    items: [
      {
        name: "Compute Engine",
        aws: "EC2",
        azure: "Virtual Machines",
        desc: "Scalable VMs in Google's infrastructure. Choose machine types from micro to high-memory, configure persistent disks, set up auto-scaling groups, and manage via console or gcloud CLI.",
        useCases: ["Web hosting", "Custom workloads", "ML training", "HPC"],
        beginner: "Think of it as renting a computer in Google's data center. You choose the size (CPU/RAM), the OS, and pay per second.",
        advanced: "Supports live migration, custom machine types (vCPUs, memory independently), sole-tenant nodes, confidential computing, and nested virtualization.",
        cli: "gcloud compute instances create my-vm --zone=us-central1-a --machine-type=e2-medium --image-family=debian-11 --image-project=debian-cloud",
        pricing: "From $0.0035/vCPU-hour (e2-micro). Sustained use discounts up to 30%. Committed use discounts up to 70%.",
        level: "beginner",
      },
      {
        name: "Cloud Run",
        aws: "Fargate",
        azure: "Container Apps",
        desc: "Serverless containers. Deploy any containerized app without managing servers. Automatically scales to zero.",
        useCases: ["APIs", "Microservices", "Event processing", "Web apps"],
        beginner: "Package your app in a container, push it, and Cloud Run handles scaling from 0 to millions of requests.",
        advanced: "Supports concurrent requests per instance, min/max instances, custom domains, VPC connectivity, and Cloud Run Jobs for batch workloads.",
        cli: "gcloud run deploy my-service --image=gcr.io/PROJECT/IMAGE --platform=managed --region=us-central1",
        pricing: "Pay per request: $0.40/million requests + CPU/memory time. Generous free tier.",
        level: "intermediate",
      },
      {
        name: "Google Kubernetes Engine",
        aws: "EKS",
        azure: "AKS",
        desc: "Managed Kubernetes for container orchestration at scale with Autopilot mode for hands-free ops.",
        useCases: ["Microservices", "CI/CD", "ML pipelines", "Multi-tenant apps"],
        beginner: "Kubernetes manages your containers automatically — scaling, healing, load balancing. GKE handles the Kubernetes master so you don't have to.",
        advanced: "Supports Autopilot (fully managed nodes), Workload Identity, Binary Authorization, Config Connector, and multi-cluster with fleet management.",
        cli: "gcloud container clusters create my-cluster --num-nodes=3 --region=us-central1",
        pricing: "Cluster management: $0.10/hour (free for one Autopilot cluster). Nodes billed as Compute Engine VMs.",
        level: "advanced",
      },
      {
        name: "App Engine",
        aws: "Elastic Beanstalk",
        azure: "App Service",
        desc: "Fully managed PaaS for web apps. Deploy code, Google handles everything else.",
        useCases: ["Web apps", "APIs", "Mobile backends"],
        beginner: "Just upload your code (Python, Java, Node, Go, PHP) and App Engine runs it. No servers to manage.",
        advanced: "Standard environment is sandboxed/faster cold starts; Flexible uses Docker containers for custom runtimes. Traffic splitting for A/B testing.",
        cli: "gcloud app deploy app.yaml",
        pricing: "Standard: free tier, then per instance-hour. Flexible: pay for underlying VMs.",
        level: "beginner",
      },
    ],
  },
  {
    category: "Storage",
    icon: "💾",
    color: "#34A853",
    items: [
      {
        name: "Cloud Storage",
        aws: "S3",
        azure: "Blob Storage",
        desc: "Object storage for any amount of data. Store and retrieve files, backups, media, and static websites.",
        useCases: ["Backups", "Static websites", "Data lakes", "Media serving"],
        beginner: "Like a giant hard drive in the cloud. You put files (objects) into buckets. Access them from anywhere via URL.",
        advanced: "Supports multi-regional, dual-region, and regional classes. Lifecycle policies move objects between classes. Versioning, retention policies, object hold, signed URLs.",
        cli: "gsutil mb gs://my-bucket && gsutil cp file.txt gs://my-bucket/",
        pricing: "Standard: $0.020/GB/month. Nearline: $0.010. Coldline: $0.004. Archive: $0.0012.",
        level: "beginner",
      },
      {
        name: "Persistent Disk",
        aws: "EBS",
        azure: "Managed Disks",
        desc: "Block storage for VMs. High-performance SSD and HDD options.",
        useCases: ["VM boot disks", "Database storage", "High IOPS workloads"],
        beginner: "The hard drive for your VM. Can be detached and reattached to different VMs.",
        advanced: "Supports regional persistent disks for HA, custom IOPS provisioning, disk snapshots, and encryption with CMEK.",
        cli: "gcloud compute disks create my-disk --size=100GB --type=pd-ssd --zone=us-central1-a",
        pricing: "SSD: $0.17/GB/month. Standard: $0.04/GB/month.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "Databases",
    icon: "🗄️",
    color: "#FBBC04",
    items: [
      {
        name: "Cloud SQL",
        aws: "RDS",
        azure: "Azure SQL",
        desc: "Managed relational database. MySQL, PostgreSQL, SQL Server fully managed.",
        useCases: ["Web apps", "ERP", "CMS", "Traditional SQL apps"],
        beginner: "Google runs your MySQL/PostgreSQL database — backups, patches, HA all handled automatically.",
        advanced: "Read replicas, point-in-time recovery, Private Service Connect, IAM authentication, and Query Insights for performance analysis.",
        cli: "gcloud sql instances create my-db --database-version=POSTGRES_14 --tier=db-n1-standard-2 --region=us-central1",
        pricing: "From $0.0150/vCPU/hour. Storage $0.17/GB/month SSD.",
        level: "beginner",
      },
      {
        name: "BigQuery",
        aws: "Redshift",
        azure: "Synapse Analytics",
        desc: "Serverless data warehouse. Query petabytes of data in seconds using SQL.",
        useCases: ["Analytics", "BI", "Data lakes", "ML feature engineering"],
        beginner: "Run SQL queries on massive datasets without setting up any servers. Pay per query.",
        advanced: "Supports partitioned/clustered tables, materialized views, authorized views, BQML for in-database ML, BigQuery Omni for multi-cloud, and Streaming inserts.",
        cli: 'bq query --use_legacy_sql=false "SELECT name, COUNT(*) FROM `bigquery-public-data.usa_names.usa_1910_2013` GROUP BY name LIMIT 10"',
        pricing: "Analysis: $5/TB processed. Storage: $0.02/GB active, $0.01/GB long-term.",
        level: "intermediate",
      },
      {
        name: "Firestore",
        aws: "DynamoDB",
        azure: "Cosmos DB",
        desc: "NoSQL document database with real-time sync and offline support.",
        useCases: ["Mobile apps", "Real-time apps", "User profiles", "Game state"],
        beginner: "Store JSON-like documents. Data syncs instantly to your app in real time. Works offline too.",
        advanced: "ACID transactions, composite indexes, collection group queries, security rules, and multi-region replication.",
        cli: "gcloud firestore databases create --location=us-east1",
        pricing: "Free tier: 1GB storage, 50K reads, 20K writes/day. Then $0.06/100K reads.",
        level: "beginner",
      },
    ],
  },
  {
    category: "Networking",
    icon: "🌐",
    color: "#EA4335",
    items: [
      {
        name: "VPC",
        aws: "VPC",
        azure: "Virtual Network",
        desc: "Virtual Private Cloud — your private network in Google Cloud.",
        useCases: ["Network isolation", "Hybrid connectivity", "Security", "Routing"],
        beginner: "Creates a private section of Google's network just for you. Your VMs live here, isolated from others.",
        advanced: "Shared VPC for multi-project networking, VPC peering, Private Google Access, Cloud NAT, hierarchical firewall policies, and VPC Flow Logs.",
        cli: "gcloud compute networks create my-vpc --subnet-mode=custom",
        pricing: "No charge for VPC itself. Charges for egress, VPN, Cloud NAT.",
        level: "intermediate",
      },
      {
        name: "Cloud Load Balancing",
        aws: "ELB/ALB/NLB",
        azure: "Azure Load Balancer",
        desc: "Global, software-defined load balancing. Distribute traffic across regions instantly.",
        useCases: ["Web scale", "Anycast global routing", "SSL termination", "gRPC"],
        beginner: "Spread incoming traffic across multiple servers so none gets overwhelmed. Google's spans the globe automatically.",
        advanced: "HTTP(S), TCP/SSL, UDP load balancers. Anycast VIP, connection draining, health checks, backend services, URL maps, Cloud Armor integration.",
        cli: "gcloud compute forwarding-rules create my-lb --global --target-http-proxy=my-proxy --ports=80",
        pricing: "From $0.025/hour per rule. Ingress processing: $0.008/GB.",
        level: "advanced",
      },
    ],
  },
  {
    category: "AI & ML",
    icon: "🤖",
    color: "#9C27B0",
    items: [
      {
        name: "Vertex AI",
        aws: "SageMaker",
        azure: "Azure ML",
        desc: "Unified ML platform for building, deploying, and scaling ML models.",
        useCases: ["Custom ML", "AutoML", "MLOps", "Generative AI"],
        beginner: "Build AI models without being a data scientist using AutoML, or bring your own TensorFlow/PyTorch models.",
        advanced: "Vertex AI Workbench (managed Jupyter), Pipelines for MLOps, Feature Store, Model Monitoring, Experiments, Matching Engine for vector search, and Generative AI Studio.",
        cli: "gcloud ai models upload --region=us-central1 --display-name=my-model --container-image-uri=gcr.io/PROJECT/IMAGE",
        pricing: "Training: from $0.49/hr (n1-standard-4). Prediction: $0.50/1K online predictions.",
        level: "advanced",
      },
    ],
  },
  {
    category: "DevOps",
    icon: "⚙️",
    color: "#00BCD4",
    items: [
      {
        name: "Cloud Build",
        aws: "CodeBuild",
        azure: "Azure DevOps",
        desc: "Serverless CI/CD platform. Build, test, deploy containers and apps.",
        useCases: ["CI/CD", "Container builds", "Automated testing", "Deployments"],
        beginner: "Automate your build process — when you push code, Cloud Build automatically tests and deploys it.",
        advanced: "Build triggers from GitHub/GitLab/Bitbucket, parallel steps, custom build workers, build caching, SLSA provenance, and approval gates.",
        cli: "gcloud builds submit --tag=gcr.io/PROJECT/IMAGE .",
        pricing: "First 120 build-minutes/day free. Then $0.003/build-minute.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "Security",
    icon: "🔒",
    color: "#F44336",
    items: [
      {
        name: "IAM",
        aws: "IAM",
        azure: "Azure AD / RBAC",
        desc: "Identity and Access Management. Control who can do what in your cloud.",
        useCases: ["Access control", "Service accounts", "Least privilege", "Audit"],
        beginner: "Decide which users/services can access which GCP resources. Like security badges for your cloud.",
        advanced: "Predefined roles, custom roles, conditional role bindings, organization policies, resource hierarchy (org → folder → project → resource), Workload Identity Federation.",
        cli: "gcloud projects add-iam-policy-binding PROJECT --member=user:EMAIL --role=roles/storage.admin",
        pricing: "Free.",
        level: "beginner",
      },
      {
        name: "Security Command Center",
        aws: "Security Hub",
        azure: "Microsoft Defender",
        desc: "Centralized security and risk management platform for GCP.",
        useCases: ["Threat detection", "Compliance", "Vulnerability management", "SIEM"],
        beginner: "Google's security dashboard that shows you all potential threats and misconfigurations across your entire GCP environment.",
        advanced: "Continuous asset discovery, threat detection with Event Threat Detection, Security Health Analytics, Container Threat Detection, and integration with Chronicle SIEM.",
        cli: "gcloud scc findings list organizations/ORG_ID",
        pricing: "Standard tier free. Premium: contact sales.",
        level: "advanced",
      },
    ],
  },
];

const AWS_PRODUCTS = [
  {
    category: "Compute",
    icon: "💻",
    color: "#FF9900",
    items: [
      {
        name: "EC2",
        gcp: "Compute Engine",
        azure: "Virtual Machines",
        desc: "Elastic Compute Cloud — virtual servers in the cloud with hundreds of instance types.",
        useCases: ["Web servers", "Databases", "HPC", "Gaming"],
        beginner: "Rent virtual computers from AWS. Choose your CPU, memory, storage, and OS.",
        advanced: "Instance families: general (M), compute (C), memory (R/X), storage (I/D/H), accelerated (P/G/Inf). Spot, Reserved, On-Demand, Savings Plans pricing. Nitro hypervisor.",
        cli: "aws ec2 run-instances --image-id ami-0abcdef1234567890 --instance-type t3.micro --key-name MyKeyPair",
        pricing: "t3.micro: $0.0104/hr. Reserved 1yr: up to 40% savings. Spot: up to 90% savings.",
        level: "beginner",
      },
      {
        name: "Lambda",
        gcp: "Cloud Functions",
        azure: "Azure Functions",
        desc: "Serverless compute. Run code without provisioning servers. Pay per 100ms.",
        useCases: ["Event processing", "APIs", "Automation", "Real-time processing"],
        beginner: "Write a function, upload it. AWS runs it only when triggered. Zero idle cost.",
        advanced: "Supports 15min max runtime, layers for dependencies, SnapStart for Java, Provisioned Concurrency, Lambda URLs, function URLs, and container image support.",
        cli: "aws lambda create-function --function-name my-function --runtime python3.11 --handler lambda_function.handler --zip-file fileb://function.zip --role arn:aws:iam::123:role/lambda-role",
        pricing: "1M free requests/month. Then $0.20/1M. Compute: $0.0000166667/GB-second.",
        level: "beginner",
      },
      {
        name: "ECS / EKS",
        gcp: "Cloud Run / GKE",
        azure: "ACI / AKS",
        desc: "Container orchestration. ECS for simpler Docker management, EKS for full Kubernetes.",
        useCases: ["Microservices", "Containerized apps", "Batch workloads"],
        beginner: "Run Docker containers on AWS. ECS is simpler, EKS gives you full Kubernetes power.",
        advanced: "ECS: task definitions, services, capacity providers (Fargate/EC2). EKS: managed control plane, node groups, Fargate profiles, add-ons.",
        cli: "aws ecs create-cluster --cluster-name my-cluster",
        pricing: "ECS: Free control plane, pay for EC2/Fargate. EKS: $0.10/hour per cluster.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "Storage",
    icon: "💾",
    color: "#FF9900",
    items: [
      {
        name: "S3",
        gcp: "Cloud Storage",
        azure: "Blob Storage",
        desc: "Simple Storage Service — object storage for any data type at any scale.",
        useCases: ["Backups", "Static sites", "Data lakes", "CDN origin"],
        beginner: "Store any file in 'buckets'. Access from anywhere. Infinitely scalable.",
        advanced: "Storage classes: Standard, Infrequent Access, Glacier Instant/Flexible/Deep Archive. Intelligent Tiering, S3 Replication, Object Lock, S3 Select, Event Notifications.",
        cli: "aws s3 mb s3://my-bucket && aws s3 cp file.txt s3://my-bucket/",
        pricing: "Standard: $0.023/GB. Glacier: $0.004/GB. Requests: $0.005/1K.",
        level: "beginner",
      },
      {
        name: "EBS",
        gcp: "Persistent Disk",
        azure: "Managed Disks",
        desc: "Elastic Block Storage — persistent block storage for EC2 instances.",
        useCases: ["EC2 boot volumes", "Database storage", "High-IOPS workloads"],
        beginner: "The hard drive for your EC2 instance. Persists data even if the VM stops.",
        advanced: "Types: gp3 (general), io2 (high IOPS, up to 64K), st1 (throughput), sc1 (cold). Snapshots, Fast Snapshot Restore, multi-attach for io2.",
        cli: "aws ec2 create-volume --availability-zone us-east-1a --size 100 --volume-type gp3",
        pricing: "gp3: $0.08/GB/month. io2: $0.125/GB/month. 3000 IOPS/TB free.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "Databases",
    icon: "🗄️",
    color: "#FF9900",
    items: [
      {
        name: "RDS",
        gcp: "Cloud SQL",
        azure: "Azure SQL",
        desc: "Relational Database Service. Managed MySQL, PostgreSQL, SQL Server, Oracle, MariaDB.",
        useCases: ["Web apps", "Traditional SQL", "ERP", "CMS"],
        beginner: "Managed database — AWS handles backups, updates, and failover.",
        advanced: "Multi-AZ for HA, Read Replicas, Performance Insights, Aurora Serverless v2 for auto-scaling, Blue/Green Deployments, RDS Proxy for connection pooling.",
        cli: "aws rds create-db-instance --db-instance-identifier mydb --db-instance-class db.t3.micro --engine mysql --master-username admin --master-user-password pass123 --allocated-storage 20",
        pricing: "t3.micro MySQL: ~$0.017/hr. Multi-AZ: 2x cost. Storage: $0.115/GB SSD.",
        level: "beginner",
      },
      {
        name: "DynamoDB",
        gcp: "Firestore/Bigtable",
        azure: "Cosmos DB",
        desc: "NoSQL key-value and document database. Single-digit millisecond performance at any scale.",
        useCases: ["Gaming", "IoT", "Session management", "Real-time apps"],
        beginner: "Super fast NoSQL database. Great when you know your access patterns and need extreme scale.",
        advanced: "On-demand vs provisioned capacity, DAX in-memory cache, Global Tables for multi-region, DynamoDB Streams, PartiQL SQL-compatible queries, point-in-time recovery.",
        cli: "aws dynamodb create-table --table-name MyTable --attribute-definitions AttributeName=id,AttributeType=S --key-schema AttributeName=id,KeyType=HASH --billing-mode PAY_PER_REQUEST",
        pricing: "On-demand: $1.25/million writes, $0.25/million reads. Storage: $0.25/GB.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "Networking",
    icon: "🌐",
    color: "#FF9900",
    items: [
      {
        name: "VPC",
        gcp: "VPC",
        azure: "Virtual Network",
        desc: "Virtual Private Cloud — isolated virtual network for your AWS resources.",
        useCases: ["Network isolation", "Hybrid cloud", "Security", "Routing"],
        beginner: "Your private section of AWS. Resources inside can't be reached from the internet unless you allow it.",
        advanced: "Subnets, route tables, Internet Gateway, NAT Gateway, VPC Peering, Transit Gateway, PrivateLink, VPC Flow Logs, Security Groups vs NACLs.",
        cli: "aws ec2 create-vpc --cidr-block 10.0.0.0/16",
        pricing: "VPC free. NAT Gateway: $0.045/hr + $0.045/GB. VPC Peering: $0.01/GB.",
        level: "intermediate",
      },
      {
        name: "Route 53",
        gcp: "Cloud DNS",
        azure: "Azure DNS",
        desc: "Scalable DNS and domain registration with health checking and routing policies.",
        useCases: ["DNS management", "Failover", "Geolocation routing", "Load balancing"],
        beginner: "Manages your domain names and routes users to the right servers. Like a phone book for the internet.",
        advanced: "Routing policies: Simple, Weighted, Latency, Failover, Geolocation, Geoproximity, Multivalue. Health checks with CloudWatch. Private hosted zones for VPC.",
        cli: "aws route53 create-hosted-zone --name example.com --caller-reference 1234",
        pricing: "$0.50/hosted zone/month (first 25 zones). Queries: $0.40/million.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "AI & ML",
    icon: "🤖",
    color: "#FF9900",
    items: [
      {
        name: "SageMaker",
        gcp: "Vertex AI",
        azure: "Azure ML",
        desc: "Fully managed ML platform — build, train, and deploy ML models at scale.",
        useCases: ["Custom ML", "MLOps", "Notebooks", "AutoML"],
        beginner: "All-in-one ML toolkit. Train models on powerful GPUs without managing servers.",
        advanced: "Studio, Autopilot, JumpStart (pretrained models), Pipelines, Feature Store, Model Monitor, Experiments, Debugger, Data Wrangler, Clarify for bias detection.",
        cli: "aws sagemaker create-training-job --training-job-name my-job --algorithm-specification TrainingImage=IMAGE,TrainingInputMode=File --role-arn ARN",
        pricing: "Notebooks: $0.05–$32+/hr by instance. Training by instance-hour.",
        level: "advanced",
      },
    ],
  },
  {
    category: "DevOps",
    icon: "⚙️",
    color: "#FF9900",
    items: [
      {
        name: "CloudFormation",
        gcp: "Cloud Deployment Manager/Terraform",
        azure: "ARM Templates/Bicep",
        desc: "Infrastructure as Code. Define and provision AWS resources via JSON/YAML templates.",
        useCases: ["IaC", "Automated provisioning", "Disaster recovery", "Compliance"],
        beginner: "Write your infrastructure in a file (YAML/JSON) and CloudFormation creates everything for you.",
        advanced: "Stacks, StackSets for multi-account, Change Sets for safe updates, Drift Detection, Custom Resources with Lambda, CDK for infrastructure in real code.",
        cli: "aws cloudformation create-stack --stack-name my-stack --template-body file://template.yaml",
        pricing: "Free. Pay only for resources created.",
        level: "intermediate",
      },
    ],
  },
];

const AZURE_PRODUCTS = [
  {
    category: "Compute",
    icon: "💻",
    color: "#0078D4",
    items: [
      {
        name: "Virtual Machines",
        gcp: "Compute Engine",
        aws: "EC2",
        desc: "IaaS VMs in Azure with hundreds of SKUs for every workload.",
        useCases: ["Lift and shift", "Custom apps", "Dev/test", "SAP/SQL workloads"],
        beginner: "Rent a Windows or Linux computer in Microsoft's data center.",
        advanced: "VM series: B (burstable), D (general), E (memory), F (compute), M (memory-intensive), N (GPU). Availability Zones, Scale Sets, Dedicated Hosts, Spot VMs.",
        cli: "az vm create --resource-group myRG --name myVM --image UbuntuLTS --admin-username azureuser --generate-ssh-keys",
        pricing: "B1s: ~$0.012/hr. Reserved 1yr: up to 40% savings. Spot: up to 90%.",
        level: "beginner",
      },
      {
        name: "Azure Functions",
        gcp: "Cloud Functions",
        aws: "Lambda",
        desc: "Event-driven serverless compute. Run code in response to triggers.",
        useCases: ["APIs", "Automation", "Event processing", "IoT"],
        beginner: "Write code that runs only when triggered. Pay for executions, not idle time.",
        advanced: "Durable Functions for stateful workflows, Premium Plan for VNet/no cold start, Flex Consumption, bindings for 30+ Azure services, extension bundles.",
        cli: "az functionapp create --resource-group myRG --consumption-plan-location eastus --runtime python --functions-version 4 --name myFunctionApp --storage-account mystorageacct",
        pricing: "1M executions free/month. Then $0.20/1M. Compute: $0.000016/GB-second.",
        level: "beginner",
      },
      {
        name: "AKS",
        gcp: "GKE",
        aws: "EKS",
        desc: "Azure Kubernetes Service — managed Kubernetes for container orchestration.",
        useCases: ["Microservices", "ML workloads", "CI/CD", "Multi-tenant"],
        beginner: "Microsoft manages your Kubernetes control plane. You manage worker nodes (or use virtual nodes).",
        advanced: "Node pools, cluster autoscaler, KEDA for event-driven scaling, Workload Identity, Azure CNI networking, GitOps with Flux, AGIC for Application Gateway ingress.",
        cli: "az aks create --resource-group myRG --name myAKSCluster --node-count 3 --generate-ssh-keys",
        pricing: "Control plane: free. Pay for VM nodes, load balancers, storage.",
        level: "advanced",
      },
    ],
  },
  {
    category: "Storage",
    icon: "💾",
    color: "#0078D4",
    items: [
      {
        name: "Blob Storage",
        gcp: "Cloud Storage",
        aws: "S3",
        desc: "Object storage for unstructured data — documents, images, videos, backups.",
        useCases: ["Backups", "Media", "Data lakes", "Static websites"],
        beginner: "Store any file in Azure 'containers'. Access via URL or SDK.",
        advanced: "Access tiers: Hot, Cool, Cold, Archive. Lifecycle management, versioning, soft delete, immutable storage (WORM), static website hosting, Azure CDN integration.",
        cli: "az storage account create --name mystorageacct --resource-group myRG --sku Standard_LRS && az storage container create --name mycontainer --account-name mystorageacct",
        pricing: "Hot: $0.018/GB. Cool: $0.01/GB. Archive: $0.00099/GB.",
        level: "beginner",
      },
    ],
  },
  {
    category: "Databases",
    icon: "🗄️",
    color: "#0078D4",
    items: [
      {
        name: "Azure SQL",
        gcp: "Cloud SQL",
        aws: "RDS",
        desc: "Fully managed SQL Server database with built-in AI performance optimization.",
        useCases: ["Enterprise apps", "ERP", "OLTP", "Legacy migration"],
        beginner: "Microsoft manages your SQL Server database — patches, backups, and HA included.",
        advanced: "Serverless tier auto-pauses when idle, Hyperscale tier scales to 100TB, Elastic Pools for multi-tenant, Always Encrypted, Azure Defender for SQL.",
        cli: "az sql server create --name myserver --resource-group myRG --location eastus --admin-user adminuser --admin-password Password123! && az sql db create --resource-group myRG --server myserver --name mydb",
        pricing: "DTU-based from $5/month. vCore: $0.1226/vCore/hr (S3-compatible).",
        level: "beginner",
      },
      {
        name: "Cosmos DB",
        gcp: "Firestore/Bigtable",
        aws: "DynamoDB",
        desc: "Globally distributed NoSQL database with multiple APIs — SQL, MongoDB, Cassandra, Gremlin.",
        useCases: ["Global apps", "IoT", "Retail", "Gaming"],
        beginner: "NoSQL database that works everywhere in the world simultaneously. Write in any region.",
        advanced: "5 consistency levels (Strong → Eventual), multi-region writes, change feed, serverless mode, partition keys, indexing policy, Jupyter notebooks integration.",
        cli: "az cosmosdb create --name myCosmosDB --resource-group myRG --locations regionName=eastus",
        pricing: "Serverless: $0.25/million RUs. Provisioned: from $0.008/100RU/hr.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "Networking",
    icon: "🌐",
    color: "#0078D4",
    items: [
      {
        name: "Virtual Network",
        gcp: "VPC",
        aws: "VPC",
        desc: "Private network for Azure resources. Full control over IP ranges, subnets, routing.",
        useCases: ["Network isolation", "Hybrid connectivity", "Security", "ExpressRoute"],
        beginner: "Your private corner of Azure. Resources here can talk to each other privately.",
        advanced: "Subnets, NSGs (network security groups), Service Endpoints, Private Endpoints, VNet Peering, VNet Gateway, Azure Firewall, Azure Bastion for secure VM access.",
        cli: "az network vnet create --resource-group myRG --name myVNet --address-prefix 10.0.0.0/16 --subnet-name mySubnet --subnet-prefix 10.0.0.0/24",
        pricing: "VNet free. VNet Peering: $0.01/GB. VPN Gateway from $0.04/hr.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "AI & ML",
    icon: "🤖",
    color: "#0078D4",
    items: [
      {
        name: "Azure AI / Azure OpenAI",
        gcp: "Vertex AI",
        aws: "SageMaker + Bedrock",
        desc: "Comprehensive AI services including OpenAI models (GPT-4, DALL-E) plus custom ML.",
        useCases: ["Generative AI", "Vision", "Speech", "Language", "Custom ML"],
        beginner: "Access GPT-4, DALL-E, and 30+ pre-built AI models via simple API calls. No ML expertise needed.",
        advanced: "Azure ML Studio, Responsible AI dashboard, Prompt Flow for LLM orchestration, AI Search (RAG), Azure OpenAI fine-tuning, managed online endpoints.",
        cli: "az cognitiveservices account create --name myAIService --resource-group myRG --kind OpenAI --sku S0 --location eastus",
        pricing: "OpenAI GPT-4: from $0.01/1K tokens. Custom Vision: $2/1K predictions.",
        level: "intermediate",
      },
    ],
  },
  {
    category: "Identity & Security",
    icon: "🔒",
    color: "#0078D4",
    items: [
      {
        name: "Azure Active Directory",
        gcp: "Cloud Identity / IAM",
        aws: "IAM + Cognito",
        desc: "Identity platform for employees, apps, and external users. SSO, MFA, Conditional Access.",
        useCases: ["SSO", "MFA", "B2B/B2C", "Zero Trust", "App registration"],
        beginner: "Microsoft's login system for your organization. One login for all your apps.",
        advanced: "Conditional Access policies, Privileged Identity Management (PIM), Identity Protection, Managed Identities for Azure resources, SCIM provisioning, External Identities.",
        cli: "az ad user create --display-name 'New User' --password Password123! --user-principal-name newuser@tenant.onmicrosoft.com",
        pricing: "Free tier included. P1: $6/user/month. P2: $9/user/month.",
        level: "beginner",
      },
    ],
  },
];

const COMPARISON_DATA = [
  { feature: "Virtual Machines", gcp: "Compute Engine", aws: "EC2", azure: "Virtual Machines" },
  { feature: "Object Storage", gcp: "Cloud Storage", aws: "S3", azure: "Blob Storage" },
  { feature: "Serverless Functions", gcp: "Cloud Functions", aws: "Lambda", azure: "Azure Functions" },
  { feature: "Managed Kubernetes", gcp: "GKE", aws: "EKS", azure: "AKS" },
  { feature: "Serverless Containers", gcp: "Cloud Run", aws: "Fargate", azure: "Container Apps" },
  { feature: "Managed SQL", gcp: "Cloud SQL", aws: "RDS", azure: "Azure SQL" },
  { feature: "NoSQL Database", gcp: "Firestore", aws: "DynamoDB", azure: "Cosmos DB" },
  { feature: "Data Warehouse", gcp: "BigQuery", aws: "Redshift", azure: "Synapse Analytics" },
  { feature: "DNS Service", gcp: "Cloud DNS", aws: "Route 53", azure: "Azure DNS" },
  { feature: "CDN", gcp: "Cloud CDN", aws: "CloudFront", azure: "Azure CDN" },
  { feature: "Load Balancer", gcp: "Cloud Load Balancing", aws: "ELB/ALB", azure: "Azure Load Balancer" },
  { feature: "VPN/Private Network", gcp: "VPC", aws: "VPC", azure: "Virtual Network" },
  { feature: "IAM / Identity", gcp: "Cloud IAM", aws: "AWS IAM", azure: "Azure AD / RBAC" },
  { feature: "ML Platform", gcp: "Vertex AI", aws: "SageMaker", azure: "Azure ML" },
  { feature: "Block Storage", gcp: "Persistent Disk", aws: "EBS", azure: "Managed Disks" },
  { feature: "IaC / Provisioning", gcp: "Deployment Manager", aws: "CloudFormation", azure: "ARM Templates" },
  { feature: "CI/CD", gcp: "Cloud Build", aws: "CodeBuild/Pipeline", azure: "Azure DevOps" },
  { feature: "Monitoring", gcp: "Cloud Monitoring", aws: "CloudWatch", azure: "Azure Monitor" },
  { feature: "Key Management", gcp: "Cloud KMS", aws: "AWS KMS", azure: "Azure Key Vault" },
  { feature: "Security Center", gcp: "Security Command Center", aws: "Security Hub", azure: "Microsoft Defender" },
];

const PROJECTS = [
  {
    title: "Launch Your First VM",
    level: "Beginner",
    levelColor: "#22c55e",
    duration: "30 min",
    clouds: ["GCP", "AWS", "AZURE"],
    desc: "Create and SSH into a virtual machine on all three clouds. Configure firewall rules, install a web server, and expose it to the internet.",
    steps: [
      "Create a project/account on your chosen cloud",
      "Navigate to compute services",
      "Choose instance type (e2-micro / t3.micro / B1s)",
      "Configure networking and firewall",
      "SSH into the instance",
      "Install nginx: sudo apt install nginx",
      "Verify your public IP serves a webpage",
    ],
    skills: ["VM creation", "SSH keys", "Firewall rules", "Public IPs"],
  },
  {
    title: "Static Website on Object Storage",
    level: "Beginner",
    levelColor: "#22c55e",
    duration: "20 min",
    clouds: ["GCP", "AWS", "AZURE"],
    desc: "Host a static HTML/CSS website on Cloud Storage, S3, or Azure Blob Storage with a custom domain.",
    steps: [
      "Create a storage bucket/container",
      "Upload your HTML/CSS/JS files",
      "Enable static website hosting",
      "Configure public access",
      "Set up custom domain (optional)",
      "Enable HTTPS with a CDN",
    ],
    skills: ["Object storage", "Static hosting", "CDN basics", "Custom domains"],
  },
  {
    title: "Serverless REST API",
    level: "Intermediate",
    levelColor: "#f59e0b",
    duration: "2 hours",
    clouds: ["GCP", "AWS", "AZURE"],
    desc: "Build a CRUD REST API using serverless functions and a managed NoSQL database. No servers required.",
    steps: [
      "Create a NoSQL database (Firestore/DynamoDB/Cosmos DB)",
      "Write Lambda/Cloud Functions/Azure Functions in Python or Node",
      "Create GET, POST, PUT, DELETE endpoints",
      "Set up API Gateway",
      "Secure with API keys or JWT",
      "Deploy and test with curl/Postman",
    ],
    skills: ["Serverless", "NoSQL", "API Gateway", "IAM roles"],
  },
  {
    title: "Kubernetes Microservices App",
    level: "Advanced",
    levelColor: "#ef4444",
    duration: "1 day",
    clouds: ["GCP", "AWS", "AZURE"],
    desc: "Deploy a multi-service application on managed Kubernetes with autoscaling, load balancing, and persistent storage.",
    steps: [
      "Create a GKE/EKS/AKS cluster",
      "Build and push Docker images to Container Registry",
      "Write Kubernetes Deployment and Service YAMLs",
      "Configure Horizontal Pod Autoscaler",
      "Set up Ingress controller with TLS",
      "Add persistent volumes for stateful services",
      "Configure liveness and readiness probes",
    ],
    skills: ["Docker", "Kubernetes", "HPA", "Ingress", "PVC"],
  },
  {
    title: "CI/CD Pipeline",
    level: "Intermediate",
    levelColor: "#f59e0b",
    duration: "3 hours",
    clouds: ["GCP", "AWS", "AZURE"],
    desc: "Automate build, test, and deploy with a full CI/CD pipeline triggered on every git push.",
    steps: [
      "Set up source repository (GitHub/GitLab)",
      "Create a Cloud Build / CodePipeline / Azure DevOps pipeline",
      "Add unit test stage",
      "Build and push Docker image on success",
      "Deploy to staging environment",
      "Add manual approval gate for production",
    ],
    skills: ["CI/CD", "Docker", "IaC", "Secrets management"],
  },
  {
    title: "Multi-Cloud Architecture",
    level: "Expert",
    levelColor: "#8b5cf6",
    duration: "1 week",
    clouds: ["GCP", "AWS", "AZURE"],
    desc: "Deploy a production app across all three clouds with unified monitoring, disaster recovery, and cost optimization.",
    steps: [
      "Design multi-cloud architecture diagram",
      "Set up VPN / interconnects between clouds",
      "Deploy app on GCP as primary",
      "Configure AWS as disaster recovery",
      "Use Azure for specific AI/ML workloads",
      "Implement unified monitoring with Datadog or Grafana",
      "Set up cost allocation tags and budgets",
    ],
    skills: ["Architecture", "VPN", "Cost optimization", "Monitoring", "DR planning"],
  },
];

const CERTS = [
  {
    provider: "Google Cloud",
    color: "#4285F4",
    icon: "🔵",
    certs: [
      { name: "Cloud Digital Leader", level: "Foundational", duration: "1-2 months", pass: "70%" },
      { name: "Associate Cloud Engineer", level: "Associate", duration: "3-6 months", pass: "70%" },
      { name: "Professional Cloud Architect", level: "Professional", duration: "6-12 months", pass: "70%" },
      { name: "Professional Data Engineer", level: "Professional", duration: "6-12 months", pass: "70%" },
      { name: "Professional DevOps Engineer", level: "Professional", duration: "6-12 months", pass: "70%" },
      { name: "Professional ML Engineer", level: "Professional", duration: "6-12 months", pass: "70%" },
    ],
  },
  {
    provider: "Amazon AWS",
    color: "#FF9900",
    icon: "🟠",
    certs: [
      { name: "Cloud Practitioner", level: "Foundational", duration: "1-2 months", pass: "70%" },
      { name: "Solutions Architect Associate", level: "Associate", duration: "3-6 months", pass: "72%" },
      { name: "Developer Associate", level: "Associate", duration: "3-6 months", pass: "72%" },
      { name: "SysOps Administrator Associate", level: "Associate", duration: "3-6 months", pass: "72%" },
      { name: "Solutions Architect Professional", level: "Professional", duration: "6-12 months", pass: "75%" },
      { name: "DevOps Engineer Professional", level: "Professional", duration: "6-12 months", pass: "75%" },
    ],
  },
  {
    provider: "Microsoft Azure",
    color: "#0078D4",
    icon: "🔷",
    certs: [
      { name: "AZ-900: Azure Fundamentals", level: "Foundational", duration: "1-2 months", pass: "70%" },
      { name: "AZ-104: Azure Administrator", level: "Associate", duration: "3-6 months", pass: "70%" },
      { name: "AZ-204: Azure Developer", level: "Associate", duration: "3-6 months", pass: "70%" },
      { name: "AZ-305: Azure Solutions Architect", level: "Expert", duration: "6-12 months", pass: "70%" },
      { name: "AZ-400: Azure DevOps Engineer", level: "Expert", duration: "6-12 months", pass: "70%" },
      { name: "AZ-500: Azure Security Engineer", level: "Associate", duration: "3-6 months", pass: "70%" },
    ],
  },
];

const QUIZ_QUESTIONS = [
  { q: "Which GCP service is equivalent to AWS S3?", options: ["Persistent Disk", "Cloud Storage", "Cloud SQL", "BigQuery"], answer: 1, cloud: "GCP" },
  { q: "What does IAM stand for?", options: ["Internet Access Management", "Identity and Access Management", "Integrated API Manager", "Internal Application Monitor"], answer: 1, cloud: "All" },
  { q: "Which AWS service provides serverless compute?", options: ["EC2", "ECS", "Lambda", "Fargate"], answer: 2, cloud: "AWS" },
  { q: "GKE, EKS, and AKS are all managed services for?", options: ["SQL databases", "Object storage", "Kubernetes", "DNS"], answer: 2, cloud: "All" },
  { q: "Which Azure service competes with AWS DynamoDB?", options: ["Azure SQL", "Cosmos DB", "Table Storage", "Redis Cache"], answer: 1, cloud: "Azure" },
  { q: "What is BigQuery best suited for?", options: ["Serving web traffic", "Analytics on large datasets", "Running virtual machines", "Managing DNS"], answer: 1, cloud: "GCP" },
  { q: "Which model best describes Cloud Run?", options: ["IaaS", "PaaS", "SaaS", "Serverless containers"], answer: 3, cloud: "GCP" },
  { q: "AWS CloudFormation is an example of?", options: ["Container orchestration", "Infrastructure as Code", "Object storage", "Serverless compute"], answer: 1, cloud: "AWS" },
];

const FOUNDATION_TOPICS = [
  {
    title: "What Is Cloud Computing?",
    icon: "☁️",
    content: `Cloud computing is the delivery of computing services—servers, storage, databases, networking, software, analytics, and intelligence—over the internet ("the cloud") to offer faster innovation, flexible resources, and economies of scale.

Instead of owning and maintaining physical data centers and servers, you can access technology services on an as-needed basis from a cloud provider like Google, Amazon, or Microsoft.

**Key Benefits:**
• Trade capital expense for variable expense
• Benefit from massive economies of scale
• Stop guessing capacity
• Increase speed and agility
• Stop spending money running and maintaining data centers
• Go global in minutes`,
  },
  {
    title: "IaaS, PaaS, SaaS",
    icon: "📚",
    content: `**Infrastructure as a Service (IaaS):** You rent raw infrastructure — VMs, storage, networks. You manage OS, middleware, apps. Examples: EC2, Compute Engine, Azure VMs.

**Platform as a Service (PaaS):** Provider manages infrastructure + OS + runtime. You manage your app and data. Examples: App Engine, Elastic Beanstalk, Azure App Service.

**Software as a Service (SaaS):** Provider manages everything. You just use the software. Examples: Gmail, Salesforce, Office 365, Zoom.

**Analogy:** Think of pizza. IaaS = pizza ingredients (you cook). PaaS = partially made pizza (you finish). SaaS = delivered pizza (just eat).`,
  },
  {
    title: "Public, Private, Hybrid, Multi-Cloud",
    icon: "🌍",
    content: `**Public Cloud:** Resources owned by a provider and shared across many customers. Most cost-effective. Examples: AWS, GCP, Azure.

**Private Cloud:** Cloud infrastructure operated solely for one organization. More control and security. On-premises or hosted.

**Hybrid Cloud:** Combination of private and public cloud, allowing workloads to move between them. Great for bursting demand or regulatory compliance.

**Multi-Cloud:** Using services from multiple public cloud providers. Avoids vendor lock-in, uses best-of-breed services.

**When to use each:**
• Startup: Public cloud (fast, cheap)
• Bank: Hybrid (regulated data stays private)
• Enterprise: Multi-cloud (resilience + best services)`,
  },
  {
    title: "Regions, Zones, & Edge Locations",
    icon: "🗺️",
    content: `**Region:** A geographic area containing cloud infrastructure. Examples: us-central1 (Iowa), eu-west-2 (London), ap-southeast-1 (Singapore). 

Choose regions based on: latency to users, compliance requirements, service availability.

**Availability Zone (Zone):** Isolated data centers within a region. Run resources across multiple zones for high availability. If one zone fails, others continue.

**Edge Locations:** Content delivery nodes closer to end users. Used by CDNs to cache content. Reduce latency for global users.

**Best Practice:** Always deploy across at least 2 zones. For critical apps, use multi-region deployments.`,
  },
  {
    title: "Cloud Billing Fundamentals",
    icon: "💰",
    content: `**Pay-as-you-go:** Pay only for what you use, when you use it. No upfront commitment.

**Committed Use / Reserved Instances:** Commit to 1-3 years of usage for 30-70% discounts.

**Spot/Preemptible Instances:** Cheapest option — unused capacity offered at 70-90% discount but can be reclaimed at any time.

**Key Cost Drivers:**
• Compute: CPU + memory + GPU time
• Storage: GB stored per month
• Networking: Data transferred out (egress)
• Operations: API calls, requests

**Cost Optimization Tips:**
• Right-size your instances
• Use reserved/committed use for baseline
• Spot instances for batch jobs
• Set billing alerts and budgets
• Use storage lifecycle policies
• Turn off dev/test environments on weekends`,
  },
  {
    title: "Console Navigation Basics",
    icon: "🖥️",
    content: `**Google Cloud Console:** console.cloud.google.com
• Left navigation: All products/services
• Top bar: Project selector, search, notifications
• Cloud Shell: Built-in terminal
• IAM section: Manage access

**AWS Console:** console.aws.amazon.com
• Services menu: 200+ services
• Region selector top-right
• CloudShell for CLI access
• Billing dashboard for cost tracking

**Azure Portal:** portal.azure.com
• Left sidebar: All services
• Search bar: Find any resource
• Resource Groups: Logical containers
• Azure Cloud Shell: Bash or PowerShell

**Pro Tips:**
• Use cloud shell for CLI practice
• Pin frequently used services
• Set default region early
• Learn keyboard shortcuts`,
  },
];

export default function CloudMasteryPlatform() {
  const [activePage, setActivePage] = useState("home");
  const [activeProvider, setActiveProvider] = useState("gcp");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [progress, setProgress] = useState({ foundation: 2, gcp: 1, aws: 0, azure: 0, projects: 0 });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [selectedFoundation, setSelectedFoundation] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);

  const toggleCategory = (cat) => setExpandedCategories(prev => ({ ...prev, [cat]: !prev[cat] }));

  const getCurrentProducts = () => {
    if (activePage === "gcp") return GCP_PRODUCTS;
    if (activePage === "aws") return AWS_PRODUCTS;
    if (activePage === "azure") return AZURE_PRODUCTS;
    return [];
  };

  const handleQuizAnswer = (idx) => {
    if (quizAnswer !== null) return;
    setQuizAnswer(idx);
    if (idx === QUIZ_QUESTIONS[quizIndex].answer) setQuizScore(s => s + 1);
  };

  const nextQuestion = () => {
    if (quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      setQuizDone(true);
    } else {
      setQuizIndex(i => i + 1);
      setQuizAnswer(null);
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizAnswer(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  const providerColor = activePage === "gcp" ? COLORS.gcp : activePage === "aws" ? COLORS.aws : COLORS.azure;
  const providerLabel = activePage === "gcp" ? "Google Cloud" : activePage === "aws" ? "Amazon AWS" : "Microsoft Azure";

  const styles = {
    app: {
      display: "flex",
      minHeight: "100vh",
      background: COLORS.bg,
      color: COLORS.text,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
      fontSize: "13px",
    },
    sidebar: {
      width: sidebarOpen ? "220px" : "56px",
      minWidth: sidebarOpen ? "220px" : "56px",
      background: COLORS.surface,
      borderRight: `1px solid ${COLORS.border}`,
      display: "flex",
      flexDirection: "column",
      transition: "width 0.2s, min-width 0.2s",
      overflow: "hidden",
      zIndex: 10,
    },
    sidebarHeader: {
      padding: "16px 12px",
      borderBottom: `1px solid ${COLORS.border}`,
      display: "flex",
      alignItems: "center",
      gap: "10px",
      cursor: "pointer",
    },
    logo: {
      width: "32px",
      height: "32px",
      borderRadius: "8px",
      background: "linear-gradient(135deg, #4285F4, #FF9900, #0078D4)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "16px",
      flexShrink: 0,
    },
    logoText: {
      fontWeight: 700,
      fontSize: "13px",
      whiteSpace: "nowrap",
      background: "linear-gradient(90deg, #4285F4, #FF9900)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    },
    navItem: (active) => ({
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "9px 12px",
      cursor: "pointer",
      borderRadius: "6px",
      margin: "1px 6px",
      background: active ? "rgba(88,166,255,0.12)" : "transparent",
      borderLeft: active ? "2px solid #58a6ff" : "2px solid transparent",
      color: active ? "#58a6ff" : COLORS.muted,
      transition: "all 0.15s",
      whiteSpace: "nowrap",
      overflow: "hidden",
    }),
    main: {
      flex: 1,
      overflow: "auto",
      display: "flex",
      flexDirection: "column",
    },
    topBar: {
      background: COLORS.surface,
      borderBottom: `1px solid ${COLORS.border}`,
      padding: "12px 24px",
      display: "flex",
      alignItems: "center",
      gap: "16px",
      position: "sticky",
      top: 0,
      zIndex: 5,
    },
    searchInput: {
      flex: 1,
      background: COLORS.bg,
      border: `1px solid ${COLORS.border}`,
      borderRadius: "8px",
      padding: "7px 14px",
      color: COLORS.text,
      fontSize: "13px",
      outline: "none",
      fontFamily: "inherit",
    },
    content: {
      padding: "24px",
      flex: 1,
    },
    heading1: {
      fontSize: "26px",
      fontWeight: 700,
      marginBottom: "8px",
      fontFamily: "'JetBrains Mono', monospace",
    },
    heading2: {
      fontSize: "18px",
      fontWeight: 600,
      marginBottom: "16px",
      color: COLORS.text,
    },
    card: {
      background: COLORS.card,
      border: `1px solid ${COLORS.border}`,
      borderRadius: "10px",
      padding: "16px",
      marginBottom: "12px",
    },
    productCard: (color) => ({
      background: COLORS.card,
      border: `1px solid ${COLORS.border}`,
      borderRadius: "10px",
      padding: "14px",
      cursor: "pointer",
      transition: "all 0.15s",
      borderLeft: `3px solid ${color}`,
    }),
    badge: (color) => ({
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: "4px",
      fontSize: "11px",
      fontWeight: 600,
      background: color + "22",
      color: color,
      border: `1px solid ${color}44`,
    }),
    btn: (color = "#58a6ff") => ({
      background: color + "22",
      border: `1px solid ${color}55`,
      color: color,
      borderRadius: "6px",
      padding: "7px 14px",
      cursor: "pointer",
      fontSize: "12px",
      fontFamily: "inherit",
      transition: "all 0.15s",
    }),
    grid: (cols = 3) => ({
      display: "grid",
      gridTemplateColumns: `repeat(auto-fill, minmax(${cols === 2 ? 280 : 220}px, 1fr))`,
      gap: "12px",
    }),
    progressBar: (pct, color) => ({
      height: "4px",
      borderRadius: "2px",
      background: COLORS.border,
      overflow: "hidden",
      position: "relative",
    }),
    stat: (color) => ({
      background: COLORS.card,
      border: `1px solid ${COLORS.border}`,
      borderRadius: "10px",
      padding: "16px",
      textAlign: "center",
      borderTop: `3px solid ${color}`,
    }),
    codeBlock: {
      background: "#0d1117",
      border: `1px solid ${COLORS.border}`,
      borderRadius: "8px",
      padding: "12px 16px",
      fontSize: "11px",
      lineHeight: 1.7,
      overflowX: "auto",
      color: "#c9d1d9",
      marginTop: "8px",
      fontFamily: "'JetBrains Mono', monospace",
    },
    tab: (active, color) => ({
      padding: "8px 16px",
      borderRadius: "6px",
      cursor: "pointer",
      background: active ? color + "22" : "transparent",
      color: active ? color : COLORS.muted,
      border: active ? `1px solid ${color}44` : "1px solid transparent",
      fontSize: "12px",
      fontFamily: "inherit",
      transition: "all 0.15s",
    }),
  };

  const renderProductDetail = (product, provColor) => (
    <div>
      <button onClick={() => setSelectedProduct(null)} style={{ ...styles.btn("#58a6ff"), marginBottom: "20px" }}>← Back</button>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
        <h1 style={{ ...styles.heading1, marginBottom: 0 }}>{product.name}</h1>
        <span style={styles.badge(provColor)}>{product.level}</span>
      </div>
      <p style={{ color: COLORS.muted, marginBottom: "24px" }}>{product.desc}</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "24px" }}>
        {product.aws && <div style={styles.stat(COLORS.aws)}><div style={{ fontSize: "11px", color: COLORS.muted }}>AWS Equiv.</div><div style={{ fontWeight: 700, color: COLORS.aws, marginTop: "4px" }}>{product.aws}</div></div>}
        {product.azure && <div style={styles.stat(COLORS.azure)}><div style={{ fontSize: "11px", color: COLORS.muted }}>Azure Equiv.</div><div style={{ fontWeight: 700, color: COLORS.azure, marginTop: "4px" }}>{product.azure}</div></div>}
        {product.gcp && <div style={styles.stat(COLORS.gcp)}><div style={{ fontSize: "11px", color: COLORS.muted }}>GCP Equiv.</div><div style={{ fontWeight: 700, color: COLORS.gcp, marginTop: "4px" }}>{product.gcp}</div></div>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div style={styles.card}>
          <h3 style={{ color: "#22c55e", fontSize: "13px", marginBottom: "8px" }}>🎯 Beginner Explanation</h3>
          <p style={{ color: COLORS.muted, lineHeight: 1.7 }}>{product.beginner}</p>
        </div>
        <div style={styles.card}>
          <h3 style={{ color: "#f59e0b", fontSize: "13px", marginBottom: "8px" }}>⚡ Advanced Deep Dive</h3>
          <p style={{ color: COLORS.muted, lineHeight: 1.7 }}>{product.advanced}</p>
        </div>
        <div style={styles.card}>
          <h3 style={{ color: "#58a6ff", fontSize: "13px", marginBottom: "8px" }}>🔧 Use Cases</h3>
          {product.useCases.map((u, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <span style={{ color: provColor }}>▶</span>
              <span style={{ color: COLORS.muted }}>{u}</span>
            </div>
          ))}
        </div>
        <div style={styles.card}>
          <h3 style={{ color: "#a855f7", fontSize: "13px", marginBottom: "8px" }}>💰 Pricing Logic</h3>
          <p style={{ color: COLORS.muted, lineHeight: 1.7 }}>{product.pricing}</p>
        </div>
      </div>
      <div style={styles.card}>
        <h3 style={{ color: "#ef4444", fontSize: "13px", marginBottom: "8px" }}>💻 CLI Command</h3>
        <div style={styles.codeBlock}>{product.cli}</div>
      </div>
    </div>
  );

  const renderHome = () => (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div style={{ fontSize: "11px", color: COLORS.muted, marginBottom: "6px", letterSpacing: "2px" }}>CLOUD MASTERY OPERATING SYSTEM</div>
        <h1 style={styles.heading1}>
          <span style={{ background: "linear-gradient(90deg, #4285F4, #FF9900, #0078D4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Welcome to CloudMaster Pro
          </span>
        </h1>
        <p style={{ color: COLORS.muted, maxWidth: "600px", lineHeight: 1.8 }}>
          The most comprehensive multi-cloud education platform. Master GCP, AWS, and Azure from beginner to elite architect.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "28px" }}>
        {[
          { label: "Cloud Products", value: "200+", color: "#4285F4" },
          { label: "Hands-on Labs", value: "50+", color: "#FF9900" },
          { label: "Certifications", value: "18", color: "#0078D4" },
          { label: "Quiz Questions", value: "100+", color: "#22c55e" },
        ].map((s, i) => (
          <div key={i} style={styles.stat(s.color)}>
            <div style={{ fontSize: "28px", fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: "11px", color: COLORS.muted, marginTop: "4px" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px", marginBottom: "24px" }}>
        <div>
          <h2 style={styles.heading2}>📊 Your Learning Progress</h2>
          {[
            { label: "Cloud Foundations", done: 2, total: 6, color: "#22c55e" },
            { label: "Google Cloud Platform", done: 1, total: 20, color: COLORS.gcp },
            { label: "Amazon Web Services", done: 0, total: 20, color: COLORS.aws },
            { label: "Microsoft Azure", done: 0, total: 18, color: COLORS.azure },
            { label: "Hands-on Projects", done: 0, total: 6, color: "#a855f7" },
          ].map((p, i) => (
            <div key={i} style={{ marginBottom: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                <span style={{ color: COLORS.text, fontSize: "12px" }}>{p.label}</span>
                <span style={{ color: COLORS.muted, fontSize: "11px" }}>{p.done}/{p.total} modules</span>
              </div>
              <div style={styles.progressBar(p.done / p.total * 100, p.color)}>
                <div style={{ height: "100%", width: `${(p.done / p.total) * 100}%`, background: p.color, borderRadius: "2px" }} />
              </div>
            </div>
          ))}
        </div>
        <div>
          <h2 style={styles.heading2}>🚀 Quick Start</h2>
          {[
            { label: "Start with Foundations", page: "foundation", color: "#22c55e" },
            { label: "Google Cloud Tour", page: "gcp", color: COLORS.gcp },
            { label: "AWS Masterclass", page: "aws", color: COLORS.aws },
            { label: "Azure Academy", page: "azure", color: COLORS.azure },
            { label: "Compare All Clouds", page: "compare", color: "#a855f7" },
            { label: "Launch a Lab Project", page: "projects", color: "#f59e0b" },
          ].map((item, i) => (
            <button key={i} onClick={() => setActivePage(item.page)} style={{ ...styles.btn(item.color), display: "block", width: "100%", textAlign: "left", marginBottom: "6px" }}>
              → {item.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
        {[
          { provider: "Google Cloud", color: COLORS.gcp, icon: "🔵", count: GCP_PRODUCTS.reduce((a, c) => a + c.items.length, 0), page: "gcp" },
          { provider: "Amazon AWS", color: COLORS.aws, icon: "🟠", count: AWS_PRODUCTS.reduce((a, c) => a + c.items.length, 0), page: "aws" },
          { provider: "Microsoft Azure", color: COLORS.azure, icon: "🔷", count: AZURE_PRODUCTS.reduce((a, c) => a + c.items.length, 0), page: "azure" },
        ].map((p, i) => (
          <div key={i} onClick={() => setActivePage(p.page)} style={{ ...styles.card, cursor: "pointer", borderTop: `3px solid ${p.color}` }}>
            <div style={{ fontSize: "24px", marginBottom: "8px" }}>{p.icon}</div>
            <div style={{ fontSize: "15px", fontWeight: 600, marginBottom: "4px", color: p.color }}>{p.provider}</div>
            <div style={{ color: COLORS.muted, fontSize: "12px" }}>{p.count} products covered</div>
            <div style={{ marginTop: "12px", color: p.color, fontSize: "12px" }}>Explore Masterclass →</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderFoundation = () => (
    <div>
      {selectedFoundation !== null ? (
        <div>
          <button onClick={() => setSelectedFoundation(null)} style={{ ...styles.btn("#58a6ff"), marginBottom: "20px" }}>← Back to Foundations</button>
          <h1 style={styles.heading1}>{FOUNDATION_TOPICS[selectedFoundation].icon} {FOUNDATION_TOPICS[selectedFoundation].title}</h1>
          <div style={styles.card}>
            <div style={{ color: COLORS.muted, lineHeight: 2.0, whiteSpace: "pre-line" }}>
              {FOUNDATION_TOPICS[selectedFoundation].content.split("\n").map((line, i) => {
                if (line.startsWith("**") && line.endsWith("**")) return <div key={i} style={{ color: COLORS.text, fontWeight: 600, marginTop: "12px" }}>{line.replace(/\*\*/g, "")}</div>;
                if (line.startsWith("• ")) return <div key={i} style={{ color: COLORS.muted, paddingLeft: "16px" }}>• {line.slice(2)}</div>;
                return <p key={i} style={{ color: COLORS.muted, margin: "6px 0" }}>{line.replace(/\*\*/g, "")}</p>;
              })}
            </div>
          </div>
          <div style={{ marginTop: "16px", display: "flex", gap: "10px" }}>
            {selectedFoundation > 0 && <button onClick={() => setSelectedFoundation(selectedFoundation - 1)} style={styles.btn("#58a6ff")}>← Previous</button>}
            {selectedFoundation < FOUNDATION_TOPICS.length - 1 && <button onClick={() => setSelectedFoundation(selectedFoundation + 1)} style={styles.btn("#22c55e")}>Next →</button>}
          </div>
        </div>
      ) : (
        <div>
          <h1 style={styles.heading1}>📐 Cloud Foundations</h1>
          <p style={{ color: COLORS.muted, marginBottom: "24px" }}>Master the fundamentals before diving into specific platforms. Every cloud architect needs this foundation.</p>
          <div style={styles.grid(2)}>
            {FOUNDATION_TOPICS.map((t, i) => (
              <div key={i} onClick={() => setSelectedFoundation(i)} style={{ ...styles.card, cursor: "pointer", borderLeft: "3px solid #22c55e" }}>
                <div style={{ fontSize: "24px", marginBottom: "8px" }}>{t.icon}</div>
                <div style={{ fontSize: "14px", fontWeight: 600, marginBottom: "6px", color: COLORS.text }}>{t.title}</div>
                <div style={{ color: COLORS.muted, fontSize: "11px" }}>Click to study →</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderCloudPage = () => {
    const products = getCurrentProducts();
    const color = providerColor;

    if (selectedProduct) return renderProductDetail(selectedProduct, color);

    return (
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>
            {activePage === "gcp" ? "🔵" : activePage === "aws" ? "🟠" : "🔷"}
          </div>
          <h1 style={{ ...styles.heading1, marginBottom: 0, color }}>{providerLabel} Masterclass</h1>
        </div>
        <p style={{ color: COLORS.muted, marginBottom: "24px" }}>
          {products.reduce((a, c) => a + c.items.length, 0)} products covered across {products.length} categories. Click any product for a deep dive.
        </p>

        {products.map((cat, ci) => (
          <div key={ci} style={{ marginBottom: "28px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", cursor: "pointer" }} onClick={() => toggleCategory(cat.category)}>
              <span style={{ fontSize: "18px" }}>{cat.icon}</span>
              <h2 style={{ fontSize: "16px", fontWeight: 600, color: cat.color, margin: 0 }}>{cat.category}</h2>
              <span style={{ color: COLORS.muted, fontSize: "12px" }}>{cat.items.length} services</span>
              <span style={{ color: COLORS.muted, marginLeft: "auto" }}>{expandedCategories[cat.category] === false ? "▶" : "▼"}</span>
            </div>
            {expandedCategories[cat.category] !== false && (
              <div style={styles.grid()}>
                {cat.items.map((item, ii) => (
                  <div key={ii} onClick={() => setSelectedProduct(item)} style={styles.productCard(cat.color)}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                      <div style={{ fontSize: "13px", fontWeight: 600, color: COLORS.text }}>{item.name}</div>
                      <span style={styles.badge(cat.color)}>{item.level}</span>
                    </div>
                    <div style={{ fontSize: "11px", color: COLORS.muted, marginBottom: "10px", lineHeight: 1.6 }}>
                      {item.desc.slice(0, 80)}...
                    </div>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {item.useCases.slice(0, 2).map((u, i) => (
                        <span key={i} style={{ fontSize: "10px", color: COLORS.muted, background: COLORS.border, borderRadius: "3px", padding: "2px 6px" }}>{u}</span>
                      ))}
                    </div>
                    <div style={{ marginTop: "10px", color: cat.color, fontSize: "11px" }}>Deep dive →</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderCompare = () => (
    <div>
      <h1 style={styles.heading1}>⚖️ Cloud Product Comparison</h1>
      <p style={{ color: COLORS.muted, marginBottom: "24px" }}>Side-by-side comparison of equivalent services across GCP, AWS, and Azure.</p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ padding: "10px 14px", textAlign: "left", color: COLORS.muted, background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, fontSize: "11px", letterSpacing: "1px" }}>FEATURE</th>
              <th style={{ padding: "10px 14px", textAlign: "left", color: COLORS.gcp, background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, fontSize: "11px", letterSpacing: "1px" }}>🔵 GOOGLE CLOUD</th>
              <th style={{ padding: "10px 14px", textAlign: "left", color: COLORS.aws, background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, fontSize: "11px", letterSpacing: "1px" }}>🟠 AMAZON AWS</th>
              <th style={{ padding: "10px 14px", textAlign: "left", color: COLORS.azure, background: COLORS.card, borderBottom: `1px solid ${COLORS.border}`, fontSize: "11px", letterSpacing: "1px" }}>🔷 MICROSOFT AZURE</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON_DATA.map((row, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}`, background: i % 2 === 0 ? "transparent" : COLORS.card + "55" }}>
                <td style={{ padding: "9px 14px", color: COLORS.muted, fontSize: "12px" }}>{row.feature}</td>
                <td style={{ padding: "9px 14px" }}>
                  <span style={styles.badge(COLORS.gcp)}>{row.gcp}</span>
                </td>
                <td style={{ padding: "9px 14px" }}>
                  <span style={styles.badge(COLORS.aws)}>{row.aws}</span>
                </td>
                <td style={{ padding: "9px 14px" }}>
                  <span style={styles.badge(COLORS.azure)}>{row.azure}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderProjects = () => (
    <div>
      {selectedProject !== null ? (
        <div>
          <button onClick={() => setSelectedProject(null)} style={{ ...styles.btn("#58a6ff"), marginBottom: "20px" }}>← All Projects</button>
          <h1 style={styles.heading1}>{PROJECTS[selectedProject].title}</h1>
          <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
            <span style={styles.badge(PROJECTS[selectedProject].levelColor)}>{PROJECTS[selectedProject].level}</span>
            <span style={styles.badge(COLORS.accent)}>⏱ {PROJECTS[selectedProject].duration}</span>
            {PROJECTS[selectedProject].clouds.map((c, i) => (
              <span key={i} style={styles.badge(c === "GCP" ? COLORS.gcp : c === "AWS" ? COLORS.aws : COLORS.azure)}>{c}</span>
            ))}
          </div>
          <p style={{ color: COLORS.muted, marginBottom: "20px", lineHeight: 1.8 }}>{PROJECTS[selectedProject].desc}</p>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px" }}>
            <div style={styles.card}>
              <h3 style={{ color: "#22c55e", fontSize: "13px", marginBottom: "12px" }}>📋 Steps to Complete</h3>
              {PROJECTS[selectedProject].steps.map((step, i) => (
                <div key={i} style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
                  <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: "#22c55e22", border: "1px solid #22c55e55", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "#22c55e", flexShrink: 0 }}>{i + 1}</div>
                  <span style={{ color: COLORS.muted, lineHeight: 1.6 }}>{step}</span>
                </div>
              ))}
            </div>
            <div>
              <div style={styles.card}>
                <h3 style={{ color: "#f59e0b", fontSize: "13px", marginBottom: "10px" }}>🎯 Skills You'll Learn</h3>
                {PROJECTS[selectedProject].skills.map((s, i) => (
                  <div key={i} style={{ marginBottom: "6px" }}>
                    <span style={styles.badge("#f59e0b")}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <h1 style={styles.heading1}>🚀 Projects & Labs</h1>
          <p style={{ color: COLORS.muted, marginBottom: "24px" }}>Hands-on projects from beginner to expert. Build real things on real clouds.</p>
          <div style={styles.grid(2)}>
            {PROJECTS.map((p, i) => (
              <div key={i} onClick={() => setSelectedProject(i)} style={{ ...styles.card, cursor: "pointer", borderTop: `3px solid ${p.levelColor}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={styles.badge(p.levelColor)}>{p.level}</span>
                  <span style={{ color: COLORS.muted, fontSize: "11px" }}>⏱ {p.duration}</span>
                </div>
                <div style={{ fontSize: "14px", fontWeight: 600, marginBottom: "8px", color: COLORS.text }}>{p.title}</div>
                <div style={{ color: COLORS.muted, fontSize: "11px", lineHeight: 1.7, marginBottom: "10px" }}>{p.desc.slice(0, 100)}...</div>
                <div style={{ display: "flex", gap: "6px" }}>
                  {p.clouds.map((c, ci) => (
                    <span key={ci} style={{ fontSize: "10px", color: c === "GCP" ? COLORS.gcp : c === "AWS" ? COLORS.aws : COLORS.azure }}>{c}</span>
                  ))}
                </div>
                <div style={{ marginTop: "10px", color: p.levelColor, fontSize: "11px" }}>Start Lab →</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderCerts = () => (
    <div>
      <h1 style={styles.heading1}>🏆 Certification Roadmap</h1>
      <p style={{ color: COLORS.muted, marginBottom: "24px" }}>Your path to industry-recognized cloud certifications across all three major providers.</p>
      {CERTS.map((provider, pi) => (
        <div key={pi} style={{ marginBottom: "28px" }}>
          <h2 style={{ ...styles.heading2, color: provider.color }}>{provider.icon} {provider.provider}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "12px" }}>
            {provider.certs.map((cert, ci) => (
              <div key={ci} style={{ ...styles.card, borderLeft: `3px solid ${provider.color}` }}>
                <div style={{ fontSize: "13px", fontWeight: 600, color: COLORS.text, marginBottom: "6px" }}>{cert.name}</div>
                <div style={{ display: "flex", gap: "6px", marginBottom: "8px", flexWrap: "wrap" }}>
                  <span style={styles.badge(cert.level === "Foundational" ? "#22c55e" : cert.level === "Associate" ? "#f59e0b" : "#ef4444")}>{cert.level}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: COLORS.muted }}>
                  <span>📅 {cert.duration}</span>
                  <span>✅ Pass: {cert.pass}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderQuiz = () => {
    if (quizDone) return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>🏆</div>
        <h1 style={styles.heading1}>Quiz Complete!</h1>
        <div style={{ fontSize: "32px", fontWeight: 700, color: quizScore >= 6 ? "#22c55e" : "#f59e0b", marginBottom: "16px" }}>
          {quizScore}/{QUIZ_QUESTIONS.length}
        </div>
        <p style={{ color: COLORS.muted, marginBottom: "24px" }}>
          {quizScore >= 7 ? "Excellent! You know your cloud fundamentals." : quizScore >= 5 ? "Good effort! Keep studying the weak areas." : "Keep learning! Review the modules and try again."}
        </p>
        <button onClick={resetQuiz} style={styles.btn("#22c55e")}>Try Again</button>
      </div>
    );

    const q = QUIZ_QUESTIONS[quizIndex];
    return (
      <div>
        <h1 style={styles.heading1}>🧠 Quiz Engine</h1>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
          <span style={{ color: COLORS.muted }}>Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}</span>
          <span style={styles.badge("#22c55e")}>Score: {quizScore}</span>
        </div>
        <div style={{ ...styles.card, marginBottom: "20px", padding: "24px" }}>
          <div style={{ fontSize: "11px", color: COLORS.muted, marginBottom: "8px" }}>CLOUD: {q.cloud}</div>
          <div style={{ fontSize: "16px", fontWeight: 600, color: COLORS.text, marginBottom: "24px", lineHeight: 1.6 }}>{q.q}</div>
          <div style={{ display: "grid", gap: "8px" }}>
            {q.options.map((opt, i) => {
              let bg = COLORS.card, border = COLORS.border, color = COLORS.text;
              if (quizAnswer !== null) {
                if (i === q.answer) { bg = "#22c55e22"; border = "#22c55e"; color = "#22c55e"; }
                else if (i === quizAnswer && quizAnswer !== q.answer) { bg = "#ef444422"; border = "#ef4444"; color = "#ef4444"; }
              }
              return (
                <div key={i} onClick={() => handleQuizAnswer(i)} style={{ padding: "12px 16px", borderRadius: "8px", background: bg, border: `1px solid ${border}`, color, cursor: quizAnswer === null ? "pointer" : "default", transition: "all 0.2s" }}>
                  <span style={{ marginRight: "10px", color: COLORS.muted }}>{String.fromCharCode(65 + i)}.</span>
                  {opt}
                </div>
              );
            })}
          </div>
        </div>
        {quizAnswer !== null && (
          <button onClick={nextQuestion} style={{ ...styles.btn("#58a6ff"), float: "right" }}>
            {quizIndex + 1 >= QUIZ_QUESTIONS.length ? "See Results" : "Next Question →"}
          </button>
        )}
      </div>
    );
  };

  const renderPage = () => {
    switch (activePage) {
      case "home": return renderHome();
      case "foundation": return renderFoundation();
      case "gcp": case "aws": case "azure": return renderCloudPage();
      case "compare": return renderCompare();
      case "projects": return renderProjects();
      case "certs": return renderCerts();
      case "quiz": return renderQuiz();
      default: return renderHome();
    }
  };

  return (
    <div style={styles.app}>
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader} onClick={() => setSidebarOpen(!sidebarOpen)}>
          <div style={styles.logo}>☁</div>
          {sidebarOpen && <span style={styles.logoText}>CloudMaster Pro</span>}
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {NAV_ITEMS.map((item) => (
            <div key={item.id} onClick={() => { setActivePage(item.id); setSelectedProduct(null); setSelectedFoundation(null); setSelectedProject(null); }} style={styles.navItem(activePage === item.id)}>
              <span style={{ fontSize: "16px", flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && <span style={{ fontSize: "12px" }}>{item.label}</span>}
            </div>
          ))}
        </div>
        {sidebarOpen && (
          <div style={{ padding: "12px", borderTop: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: "10px", color: COLORS.muted, lineHeight: 1.8 }}>
              GCP • AWS • Azure<br />
              <span style={{ color: "#22c55e" }}>● Active Session</span>
            </div>
          </div>
        )}
      </div>

      <div style={styles.main}>
        <div style={styles.topBar}>
          <input
            style={styles.searchInput}
            placeholder="Search products, services, commands..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span style={styles.badge("#4285F4")}>GCP</span>
          <span style={styles.badge("#FF9900")}>AWS</span>
          <span style={styles.badge("#0078D4")}>AZURE</span>
        </div>
        <div style={styles.content}>
          {renderPage()}
        </div>
      </div>
    </div>
  );
}