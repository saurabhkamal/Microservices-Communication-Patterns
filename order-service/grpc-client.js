const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const packageDefinition = protoLoader.loadSync(
  path.join(__dirname, '../shared-proto/product.proto'),
  {}
);

const productProto = grpc.loadPackageDefinition(packageDefinition).product;

const client = new productProto.ProductService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// Function to get product via gRPC
const getProduct = (productId) => {
  return new Promise((resolve, reject) => {
    client.getProduct({ productId }, (err, response) => {
      if (err) reject(err);
      else resolve(response);
    });
  });
};

// Function to deduct stock via gRPC
const deductStock = (productId, quantity) => {
  return new Promise((resolve, reject) => {
    client.deductStock({ productId, quantity }, (err, response) => {
      if (err) reject(err);
      else resolve(response);
    });
  });
};

module.exports = { getProduct, deductStock };