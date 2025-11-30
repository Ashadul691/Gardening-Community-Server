const express = require('express')
const cors = require('cors')
const app = express()
require('dotenv').config()
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


const port = process.env.PORT||5000
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster1.oj0pxsm.mongodb.net/?appName=Cluster1`;


app.use(cors())
app.use(express.json())

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


async function run() {
  try {
    
    await client.connect();
    
        const gardenersCollection = client.db('gardenDB').collection('gardeners');
        const tipsCollection = client.db('gardenDB').collection('tips');
        const usersCollection = client.db('gardenDB').collection('users');
        

       
        app.get('/gardeners', async (req, res) => {
            const result = await gardenersCollection.find().toArray();
            res.send(result);
        });

        app.get('/gardeners/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await gardenersCollection.findOne(query);
            res.send(result);
        });

        app.post('/gardeners', async (req, res) => {
            const newGardener = req.body;
            const result = await gardenersCollection.insertOne(newGardener);
            res.send(result);
        });




        app.put('/gardeners/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) };
            const options = { upsert: true };
            const updatedGardener = req.body;
            const updatedDoc = {
                $set: updatedGardener
            };
            const result = await gardenersCollection.updateOne(filter, updatedDoc, options);
            res.send(result);
        });

        app.delete('/gardeners/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await gardenersCollection.deleteOne(query);
            res.send(result);
        });

      
        app.get('/tips', async (req, res) => {
            const result = await tipsCollection.find().sort({ createdAt: -1 }).toArray();
            res.send(result);
        });

        app.get('/tips/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await tipsCollection.findOne(query);
            res.send(result);
        });

        app.get('/tips/user/:email', async (req, res) => {
            const email = req.params.email;
            const query = { userEmail: email };
            const result = await tipsCollection.find(query).sort({ createdAt: -1 }).toArray();
            res.send(result);
        });

        app.post('/tips', async (req, res) => {
            const newTip = req.body;
            const result = await tipsCollection.insertOne(newTip);
            res.send(result);
        });

        
        
        app.put('/tips/:id', async (req, res) => {
    try {
        const id = req.params.id;
        console.log('Received update request for tip ID:', id);
        console.log('Request body:', req.body);
        
       
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid tip ID format' 
            });
        }
        
        const filter = { _id: new ObjectId(id) };
        const updatedTip = req.body;
        
        delete updatedTip._id;
        
        const updatedDoc = {
            $set: updatedTip
        };
        
        const result = await tipsCollection.updateOne(filter, updatedDoc);
        
        console.log('Update result:', result);
        
        if (result.matchedCount === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Tip not found' 
            });
        }
        
        res.status(200).json({ 
            success: true, 
            acknowledged: result.acknowledged,
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount,
            message: 'Tip updated successfully' 
        });
        
    } catch (error) {
        console.error('Error updating tip:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update tip',
            error: error.message 
        });
    }
});


        app.delete('/tips/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await tipsCollection.deleteOne(query);
            res.send(result);
        });

        

        // Users APIs
        app.get('/users', async (req, res) => {
            const result = await usersCollection.find().toArray();
            res.send(result);
        });

        app.get('/users/:email', async (req, res) => {
            const email = req.params.email;
            const query = { email: email };
            const result = await usersCollection.findOne(query);
            res.send(result);
        });

        app.post('/users', async (req, res) => {
            const userProfile = req.body;
            const result = await usersCollection.insertOne(userProfile);
            res.send(result);
        });

                


        app.patch('/users', async (req, res) => {
            const { email, lastSignInTime } = req.body;
            const filter = { email: email };
            const updatedDoc = {
                $set: {
                    lastSignInTime: lastSignInTime
                }
            };
            const result = await usersCollection.updateOne(filter, updatedDoc);
            res.send(result);
        });

        app.delete('/users/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await usersCollection.deleteOne(query);
            res.send(result);
        });

        app.get('/', (req, res) => {
            res.send('Hello World!')
        });

        app.listen(port, () => {
            console.log(`Example app listening on port ${port}`)
        });
    
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    //await client.close();
  }
}
run().catch(console.dir);


