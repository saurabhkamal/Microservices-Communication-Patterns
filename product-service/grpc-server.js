const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const packageDefinition = protoLoader.loadSync(
  path.join(__dirname, '../shared-proto/product.proto'),
  {}
);

const productProto = grpc.loadPackageDefinition(packageDefinition).product;

// Mock database
const products = [
  { id: '1', name: 'Laptop', price: 999, stock: 10 },
  { id: '2', name: 'Mouse', price: 29, stock: 50 }
];

const productService = {
  getProduct: (call, callback) => {
    const product = products.find(p => p.id === call.request.productId);
    if (!product) {
      callback(new Error('Product not found'));
      return;
    }
    callback(null, product);
  },
  
  checkStock: (call, callback) => {
    const product = products.find(p => p.id === call.request.productId);
    if (!product) {
      callback(new Error('Product not found'));
      return;
    }
    callback(null, { productId: product.id, stock: product.stock });
  },
  
  deductStock: (call, callback) => {
    const product = products.find(p => p.id === call.request.productId);
    if (!product) {
      callback(new Error('Product not found'));
      return;
    }
    if (product.stock < call.request.quantity) {
      callback(new Error('Insufficient stock'));
      return;
    }
    product.stock -= call.request.quantity;
    callback(null, { success: true, newStock: product.stock });
  }
};

const server = new grpc.Server();
server.addService(productProto.ProductService.service, productService);

server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), () => {
  server.start();
  console.log('gRPC Product Service running on port 50051');
});